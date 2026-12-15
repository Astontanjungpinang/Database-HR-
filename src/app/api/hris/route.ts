import { NextRequest, NextResponse } from "next/server";

const GAS_URL = process.env.HRIS_GAS_URL || "";
const API_SECRET = process.env.HRIS_API_SECRET || "";

export async function POST(req: NextRequest) {
  try {
    if (!GAS_URL || !GAS_URL.startsWith("https://script.google.com/")) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Konfigurasi HRIS_GAS_URL di server Vercel/lokal belum terpasang dengan benar.",
        },
        { status: 500 }
      );
    }

    const body = await req.json();

    // Sisipkan API_SECRET di sisi server agar tidak pernah terekspos ke browser
    const securePayload = {
      ...body,
      api_secret: API_SECRET,
    };

    const response = await fetch(GAS_URL, {
      method: "POST",
      headers: {
        "Content-Type": "text/plain;charset=utf-8",
      },
      body: JSON.stringify(securePayload),
      redirect: "follow",
    });

    const rawText = await response.text();
    try {
      const jsonData = JSON.parse(rawText);
      return NextResponse.json(jsonData);
    } catch {
      return NextResponse.json(
        {
          success: false,
          message:
            "Server Google Apps Script mengembalikan format tidak valid. Pastikan Web App sudah di-Deploy versi terbaru dengan akses 'Anyone'.",
        },
        { status: 502 }
      );
    }
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : "Terjadi kesalahan komunikasi pada server HRIS.",
      },
      { status: 500 }
    );
  }
}
