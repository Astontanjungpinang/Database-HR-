import { NextRequest, NextResponse } from "next/server";

const SESSION_COOKIE_NAME = "hris_session_token";
const SESSION_MAX_AGE = 60 * 30; // 30 menit (selaras dengan Code.gs)

export async function POST(req: NextRequest) {
  try {
    const gasUrl = process.env.HRIS_GAS_URL;
    const apiSecret = process.env.HRIS_API_SECRET;

    if (!gasUrl || !apiSecret) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Konfigurasi HRIS_GAS_URL atau HRIS_API_SECRET di server Vercel/lokal belum terpasang dengan benar.",
        },
        { status: 500 }
      );
    }

    const body = await req.json();
    const action = String(body?.action || "");

    // Ambil session_token dari HTTP-Only Cookie (jika ada)
    const cookieToken = req.cookies.get(SESSION_COOKIE_NAME)?.value || "";

    // Susun payload yang akan dikirim ke Google Apps Script
    const payload = {
      ...body,
      api_secret: apiSecret,
      // Sisipkan session_token otomatis untuk semua action selain login
      ...(action !== "login" && cookieToken
        ? { session_token: cookieToken }
        : {}),
    };

    const gasResponse = await fetch(gasUrl, {
      method: "POST",
      headers: {
        "Content-Type": "text/plain;charset=utf-8",
      },
      body: JSON.stringify(payload),
      cache: "no-store",
    });

    const rawText = await gasResponse.text();
    let data: any;
    try {
      data = JSON.parse(rawText);
    } catch {
      return NextResponse.json(
        {
          success: false,
          message:
            "Respons dari server Google Apps Script tidak valid (bukan JSON).",
        },
        { status: 502 }
      );
    }

    // Jika login berhasil dan Code.gs mengembalikan session_token
    if (action === "login" && data?.success && data?.session_token) {
      const token = data.session_token;
      // Hapus token dari body JSON agar tidak terekspos ke JavaScript browser
      delete data.session_token;

      const res = NextResponse.json(data, { status: 200 });
      res.cookies.set({
        name: SESSION_COOKIE_NAME,
        value: token,
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
        maxAge: SESSION_MAX_AGE,
      });
      return res;
    }

    // Jika logout atau sesi kedaluwarsa di Code.gs, bersihkan cookie
    if (
      action === "logout" ||
      (data?.success === false &&
        typeof data?.message === "string" &&
        data.message.toLowerCase().includes("sesi login telah berakhir"))
    ) {
      const res = NextResponse.json(data, { status: 200 });
      res.cookies.delete(SESSION_COOKIE_NAME);
      return res;
    }

    // Perpanjang masa aktif cookie jika request non-login sukses
    const res = NextResponse.json(data, { status: 200 });
    if (action !== "login" && cookieToken && data?.success) {
      res.cookies.set({
        name: SESSION_COOKIE_NAME,
        value: cookieToken,
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
        maxAge: SESSION_MAX_AGE,
      });
    }

    return res;
  } catch (err: any) {
    return NextResponse.json(
      {
        success: false,
        message: "Terjadi kesalahan pada server proxy HRIS: " + (err?.message || "Unknown error"),
      },
      { status: 500 }
    );
  }
}
