"use client";

import React, { useState, useEffect } from "react";
import {
  Users,
  CalendarDays,
  Clock,
  LogOut,
  Plus,
  CheckCircle2,
  XCircle,
  Camera,
  Building2,
  History,
  UserCheck,
  Edit3,
  Trash2,
  FileText,
  Sparkles,
  RefreshCw,
  AlertTriangle,
  ShieldCheck,
  CalendarPlus,
  Send,
  BadgeCheck,
  Info,
  Handshake,
  Mail,
  Phone,
  Briefcase,
  Award,
} from "lucide-react";

const API_URL = process.env.NEXT_PUBLIC_GSHEET_URL || "";

const DEPARTEMEN_HOTEL = [
  "Executive Office",
  "Front Office",
  "Admin & General",
  "Housekeeping",
  "F&B Service",
  "F&B Product",
  "Engineering",
  "Sales & Marketing",
  "Information Technology",
  "Accounting",
  "Human Resource",
  "Security",
];

const STATUS_KARYAWAN_LIST = [
  "PKWTT (Tetap)",
  "PKWT (Kontrak)",
  "Daily Worker (Casual)",
  "Trainee / Magang",
];

const AGAMA_LIST = [
  "Islam",
  "Kristen Protestan",
  "Katolik",
  "Hindu",
  "Buddha",
  "Konghucu",
];

const STATUS_PERNIKAHAN_LIST = [
  "Belum Menikah",
  "Menikah",
  "Cerai Hidup",
  "Cerai Mati",
];

// Helper: Menghitung batas tanggal paling lama (10 hari ke belakang dari hari ini)
const getMinBackdateStr = () => {
  const d = new Date();
  d.setDate(d.getDate() - 10);
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
};

// Helper: Menghitung lama masa kerja dari Tanggal_Join
const hitungMasaKerja = (tglJoinStr: string) => {
  if (!tglJoinStr) return "-";
  const parts = String(tglJoinStr).split("-");
  if (parts.length !== 3) return "-";

  const start = new Date(
    parseInt(parts[0], 10),
    parseInt(parts[1], 10) - 1,
    parseInt(parts[2], 10)
  );
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  if (isNaN(start.getTime()) || start > today) return "0 Hari";

  let years = today.getFullYear() - start.getFullYear();
  let months = today.getMonth() - start.getMonth();
  let days = today.getDate() - start.getDate();

  if (days < 0) {
    months--;
    const prevMonth = new Date(today.getFullYear(), today.getMonth(), 0);
    days += prevMonth.getDate();
  }
  if (months < 0) {
    years--;
    months += 12;
  }

  const hasil: string[] = [];
  if (years > 0) hasil.push(`${years} Tahun`);
  if (months > 0) hasil.push(`${months} Bulan`);
  hasil.push(`${days} Hari`);

  return hasil.join(" ");
};

// Helper: Format Badge Status Hierarki
const renderStatusBadge = (status: string) => {
  if (status === "Approved") {
    return (
      <span className="text-xs font-bold px-3.5 py-1.5 rounded-full bg-emerald-100 text-emerald-700">
        Approved (Selesai)
      </span>
    );
  }
  if (status === "Rejected") {
    return (
      <span className="text-xs font-bold px-3.5 py-1.5 rounded-full bg-red-100 text-red-700">
        Rejected
      </span>
    );
  }
  if (status === "Pending HOD") {
    return (
      <span className="text-xs font-bold px-3.5 py-1.5 rounded-full bg-amber-100 text-amber-800">
        1/2 Menunggu HOD
      </span>
    );
  }
  if (status === "Pending GM") {
    return (
      <span className="text-xs font-bold px-3.5 py-1.5 rounded-full bg-purple-100 text-purple-800">
        1/2 Menunggu GM
      </span>
    );
  }
  if (status === "Pending HR" || status === "Pending") {
    return (
      <span className="text-xs font-bold px-3.5 py-1.5 rounded-full bg-blue-100 text-blue-800">
        2/2 Menunggu HR Final
      </span>
    );
  }
  return (
    <span className="text-xs font-bold px-3.5 py-1.5 rounded-full bg-slate-100 text-slate-700">
      {status}
    </span>
  );
};

export default function HotelHRApp() {
  const [user, setUser] = useState<any>(null);
  const [idInput, setIdInput] = useState("");
  const [pinInput, setPinInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  // Data States
  const [karyawanList, setKaryawanList] = useState<any[]>([]);
  const [rekanDept, setRekanDept] = useState<any[]>([]);
  const [pengajuanList, setPengajuanList] = useState<any[]>([]);
  const [teamApprovalList, setTeamApprovalList] = useState<any[]>([]);
  const [logList, setLogList] = useState<any[]>([]);
  const [dpDetails, setDpDetails] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState("ajukan");
  const [filterDept, setFilterDept] = useState("ALL");

  // Modal & Form States
  const [showKaryawanModal, setShowKaryawanModal] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [formKaryawan, setFormKaryawan] = useState({
    ID_Karyawan: "",
    NIK_KTP: "",
    Nama_Lengkap: "",
    Departemen: "Front Office",
    Jabatan: "",
    Status_Karyawan: "PKWT (Kontrak)",
    Tanggal_Join: "",
    Email: "",
    No_HP_Staff: "",
    No_HP_Darurat: "",
    Ukuran_Seragam: "L",
    Sertifikat_Khusus: "",
    PIN_Login: "123456",
    Role: "STAFF",
    Sisa_Cuti_Tahunan: 12,
    Sisa_DP: 0,
    Link_Foto: "",
    fotoBase64: "",
    Agama: "Islam",
    Status_Pernikahan: "Belum Menikah",
    Jumlah_Anak: 0,
  });

  // Form Pengajuan Cuti / Pengajuan DP
  const [formCuti, setFormCuti] = useState({
    Jenis_Cuti: "Cuti Tahunan",
    Tanggal_Mulai: "",
    Tanggal_Selesai: "",
    Jumlah_Hari: 1,
    PIC_Pengganti: "",
    Alasan: "",
  });

  // Modal Adjustment Saldo DP/Cuti (HR)
  const [showSaldoModal, setShowSaldoModal] = useState(false);
  const [formSaldo, setFormSaldo] = useState({
    ID_Karyawan: "",
    Nama_Lengkap: "",
    Jenis_Saldo: "DP",
    Tanggal_Dapat: new Date().toISOString().split("T")[0],
    Jumlah: 1,
    Keterangan: "Masuk Public Holiday / Extra Off",
  });

  const userRole = user ? String(user.Role || "STAFF").toUpperCase() : "STAFF";
  const isAdmin = userRole === "HR";
  const isHOD = userRole === "HOD";
  const isGM = userRole === "GM";
  const isApprover = isHOD || isGM;

  const minBackdate = getMinBackdateStr();
  const hasSaldoDP = user && Number(user.Sisa_DP || 0) > 0;
  const isBelumMenikah = formKaryawan.Status_Pernikahan === "Belum Menikah";

  // Cek apakah berhak mengajukan DP (PKWTT / PKWT)
  const canClaimDP =
    user &&
    (() => {
      const s = String(user.Status_Karyawan || "").toUpperCase();
      return (
        s.includes("PKWTT") ||
        s.includes("PKWT") ||
        s.includes("TETAP") ||
        s.includes("KONTRAK")
      );
    })();

  const isKlaimDP = formCuti.Jenis_Cuti === "Klaim Saldo DP (Masuk Hari Libur)";

  const callApi = async (payload: any) => {
    if (!API_URL) {
      alert("NEXT_PUBLIC_GSHEET_URL belum diatur di Environment Variables!");
      return { success: false };
    }
    const res = await fetch(API_URL, {
      method: "POST",
      body: JSON.stringify(payload),
    });
    return await res.json();
  };

  useEffect(() => {
    if (formCuti.Tanggal_Mulai && formCuti.Tanggal_Selesai) {
      const start = new Date(formCuti.Tanggal_Mulai);
      const end = new Date(formCuti.Tanggal_Selesai);
      const diff =
        Math.ceil((end.getTime() - start.getTime()) / (1000 * 3600 * 24)) + 1;
      if (diff > 0) {
        setFormCuti((prev) => ({ ...prev, Jumlah_Hari: Math.round(diff) }));
      }
    }
  }, [formCuti.Tanggal_Mulai, formCuti.Tanggal_Selesai]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg("");
    try {
      const res = await callApi({
        action: "login",
        id_karyawan: idInput,
        pin: pinInput,
      });
      if (res.success) {
        setUser(res.user);
        const r = String(res.user.Role || "STAFF").toUpperCase();
        if (r === "HR") {
          setActiveTab("karyawan");
        } else if (r === "HOD" || r === "GM") {
          setActiveTab("team_approval");
        } else {
          setActiveTab("ajukan");
        }
        await loadDashboard(res.user.ID_Karyawan, res.user.Role);
      } else {
        setErrorMsg(res.message || "Gagal login");
      }
    } catch {
      setErrorMsg("Terjadi kesalahan koneksi ke database.");
    }
    setLoading(false);
  };

  const loadDashboard = async (id: string, role: string) => {
    setLoading(true);
    const res = await callApi({
      action: "getDashboardData",
      id_karyawan: id,
      role: role,
    });
    if (res.success) {
      setUser(res.currentUser);
      const r = String(res.currentUser.Role || "STAFF").toUpperCase();
      setLogList(res.logs || []);
      setDpDetails(res.dpDetails || []);

      if (r === "HR") {
        setKaryawanList(res.karyawan || []);
        setPengajuanList(res.pengajuan || []);
        setTeamApprovalList([]);
      } else {
        setKaryawanList([]);
        setRekanDept(res.rekanDepartemen || []);
        // Pisahkan pengajuan pribadi dan pengajuan tim (untuk HOD / GM)
        const allReq = res.pengajuan || [];
        setPengajuanList(
          allReq.filter(
            (p: any) => String(p.ID_Karyawan) === String(res.currentUser.ID_Karyawan)
          )
        );
        setTeamApprovalList(res.teamApproval || []);
      }
    }
    setLoading(false);
  };

  const generateNextId = () => {
    const nums = karyawanList
      .map((k) => {
        const match = String(k.ID_Karyawan).match(/(\d+)$/);
        return match ? parseInt(match[1], 10) : 0;
      })
      .filter((n) => !isNaN(n));
    const maxNum = nums.length > 0 ? Math.max(...nums) : 0;
    return `HTL-${String(maxNum + 1).padStart(3, "0")}`;
  };

  const handleFotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        const MAX_WIDTH = 450;
        const scaleSize = MAX_WIDTH / img.width;
        canvas.width = MAX_WIDTH;
        canvas.height = img.height * scaleSize;
        const ctx = canvas.getContext("2d");
        ctx?.drawImage(img, 0, 0, canvas.width, canvas.height);
        const compressedBase64 = canvas.toDataURL("image/jpeg", 0.75);
        setFormKaryawan((prev) => ({ ...prev, fotoBase64: compressedBase64 }));
      };
      img.src = event.target?.result as string;
    };
    reader.readAsDataURL(file);
  };

  const handleSaveKaryawan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAdmin) return;
    setLoading(true);
    const statusPernikahanFinal = formKaryawan.Status_Pernikahan || "Belum Menikah";
    const jumlahAnakFinal =
      statusPernikahanFinal === "Belum Menikah"
        ? 0
        : Number(formKaryawan.Jumlah_Anak || 0);

    const res = await callApi({
      action: "saveKaryawan",
      requester_id: user.ID_Karyawan,
      data: {
        ...formKaryawan,
        Status_Karyawan: formKaryawan.Status_Karyawan || "PKWTT (Tetap)",
        Agama: formKaryawan.Agama || "Islam",
        Status_Pernikahan: statusPernikahanFinal,
        Jumlah_Anak: jumlahAnakFinal,
        isEdit: isEditMode,
      },
    });
    if (res.success) {
      alert(res.message);
      setShowKaryawanModal(false);
      await loadDashboard(user.ID_Karyawan, user.Role);
    } else {
      alert(res.message);
    }
    setLoading(false);
  };

  const handleDeleteKaryawan = async (idTarget: string, nama: string) => {
    if (!isAdmin) return;
    if (!confirm(`Hapus data karyawan ${nama} (${idTarget})?`)) return;
    setLoading(true);
    const res = await callApi({
      action: "deleteKaryawan",
      requester_id: user.ID_Karyawan,
      id_karyawan: idTarget,
    });
    if (res.success) {
      await loadDashboard(user.ID_Karyawan, user.Role);
    } else {
      alert(res.message);
    }
    setLoading(false);
  };

  const handleRunAccrual = async () => {
    if (!isAdmin) return;
    if (
      !confirm(
        "Jalankan penambahan cuti tahunan bulanan (+1.25 hari) untuk semua karyawan Tetap/Kontrak bulan ini?"
      )
    )
      return;
    setLoading(true);
    const res = await callApi({
      action: "runAccrual",
      requester_id: user.ID_Karyawan,
    });
    alert(res.message);
    if (res.success) {
      await loadDashboard(user.ID_Karyawan, user.Role);
    }
    setLoading(false);
  };

  const handleAjukanCuti = async (e: React.FormEvent) => {
    e.preventDefault();

    if (formCuti.Jenis_Cuti === "Day Off Payment (DP)" && !hasSaldoDP) {
      alert("Saldo DP (Day Off Payment) Anda saat ini 0 hari sehingga tidak dapat diajukan.");
      return;
    }

    if (formCuti.Tanggal_Mulai < minBackdate || formCuti.Tanggal_Selesai < minBackdate) {
      alert(`Tanggal pengajuan maksimal mundur (backdate) 10 hari ke belakang (${minBackdate}).`);
      return;
    }

    setLoading(true);
    const durasiBulat = Math.max(1, Math.round(Number(formCuti.Jumlah_Hari) || 1));
    const res = await callApi({
      action: "ajukanCuti",
      data: {
        ...formCuti,
        Jumlah_Hari: durasiBulat,
        PIC_Pengganti: isKlaimDP ? "-" : formCuti.PIC_Pengganti || "-",
        ID_Karyawan: user.ID_Karyawan,
        Requester_Role: userRole,
      },
    });
    if (res.success) {
      const targetInfo = isHOD
        ? "General Manager (GM) dan dilanjutkan ke HR."
        : isGM
        ? "HRD untuk pencatatan."
        : `HOD Departemen ${user.Departemen} dan dilanjutkan ke HR.`;
      alert(
        `Pengajuan berhasil dikirim! Menunggu persetujuan dari ${targetInfo}`
      );
      setFormCuti({
        Jenis_Cuti: "Cuti Tahunan",
        Tanggal_Mulai: "",
        Tanggal_Selesai: "",
        Jumlah_Hari: 1,
        PIC_Pengganti: "",
        Alasan: "",
      });
      await loadDashboard(user.ID_Karyawan, user.Role);
      setActiveTab("status");
    } else {
      alert(res.message);
    }
    setLoading(false);
  };

  // Proses Approval (Digunakan oleh HOD, GM, maupun HR Final)
  const handleProsesCuti = async (
    idPengajuan: string,
    decision: "Approved" | "Rejected",
    jenisCuti?: string,
    stage: "HOD" | "GM" | "HR" = "HR"
  ) => {
    const isClaim = jenisCuti === "Klaim Saldo DP (Masuk Hari Libur)";
    let promptText = "";

    if (decision === "Approved") {
      if (stage === "HOD") {
        promptText = "Catatan HOD (opsional, akan diteruskan ke HRD):";
      } else if (stage === "GM") {
        promptText = "Catatan General Manager (opsional, akan diteruskan ke HRD):";
      } else {
        promptText = isClaim
          ? "Catatan HR Final (opsional, misal: Verified masuk Public Holiday):"
          : "Catatan HR Final (opsional, misal: Selamat berlibur):";
      }
    } else {
      promptText = `Alasan penolakan oleh ${stage}:`;
    }

    const catatan = prompt(promptText);
    if (catatan === null) return;

    setLoading(true);
    const res = await callApi({
      action: "prosesCuti",
      requester_id: user.ID_Karyawan,
      approver_role: userRole,
      approver_name: user.Nama_Lengkap,
      stage: stage,
      id_pengajuan: idPengajuan,
      status: decision,
      catatan_hr: catatan,
    });
    if (res.success) {
      alert(res.message);
      await loadDashboard(user.ID_Karyawan, user.Role);
    } else {
      alert(res.message);
    }
    setLoading(false);
  };

  const handleAdjustSaldo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAdmin) return;
    setLoading(true);
    const res = await callApi({
      action: "adjustSaldo",
      requester_id: user.ID_Karyawan,
      data: formSaldo,
    });
    if (res.success) {
      alert(res.message);
      setShowSaldoModal(false);
      await loadDashboard(user.ID_Karyawan, user.Role);
    } else {
      alert(res.message);
    }
    setLoading(false);
  };

  const getPreviewExpired = (tglStr: string) => {
    if (!tglStr) return "-";
    const d = new Date(tglStr);
    const exp = new Date(d.getFullYear(), d.getMonth() + 3, d.getDate());
    return exp.toISOString().split("T")[0];
  };

  // ==================== HALAMAN LOGIN ====================
  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-slate-800 to-amber-950 p-4">
        <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl overflow-hidden">
          <div className="bg-amber-600 p-6 text-white text-center">
            <div className="w-14 h-14 bg-white/20 rounded-2xl flex items-center justify-center mx-auto mb-3">
              <Building2 className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-xl font-bold tracking-wide">HOSPITALITY HR PORTAL</h1>
            <p className="text-amber-100 text-xs mt-1">
              Aston Tanjungpinang • Employee Database & Leave Approval
            </p>
          </div>

          <form onSubmit={handleLogin} className="p-6 space-y-4">
            {errorMsg && (
              <div className="bg-red-50 text-red-600 text-sm p-3 rounded-lg border border-red-200">
                {errorMsg}
              </div>
            )}
            <div>
              <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">
                ID Karyawan
              </label>
              <input
                type="text"
                required
                placeholder="Contoh: 00075 atau HTL-001"
                value={idInput}
                onChange={(e) => setIdInput(e.target.value)}
                className="w-full px-4 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-amber-500 focus:outline-none uppercase"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">
                PIN Akses
              </label>
              <input
                type="password"
                required
                placeholder="••••••"
                value={pinInput}
                onChange={(e) => setPinInput(e.target.value)}
                className="w-full px-4 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-amber-500 focus:outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-amber-600 hover:bg-amber-700 text-white font-semibold py-3 rounded-xl transition shadow-md disabled:opacity-50"
            >
              {loading ? "Memverifikasi..." : "Masuk ke Portal"}
            </button>
          </form>
        </div>
      </div>
    );
  }

  // Hitung jumlah antrean untuk HR (khusus yang sudah diapprove HOD/GM yaitu Pending HR / Pending)
  const hrPendingCount = pengajuanList.filter(
    (p) => p.Status === "Pending HR" || p.Status === "Pending"
  ).length;
  const allUnfinishedCount = pengajuanList.filter(
    (p) => p.Status !== "Approved" && p.Status !== "Rejected"
  ).length;

  // Hitung antrean untuk HOD / GM
  const teamPendingCount = teamApprovalList.filter(
    (p) =>
      (isHOD && p.Status === "Pending HOD") ||
      (isGM && p.Status === "Pending GM")
  ).length;

  const filteredKaryawan =
    filterDept === "ALL"
      ? karyawanList
      : karyawanList.filter((k) => k.Departemen === filterDept);

  return (
    <div className="min-h-screen bg-slate-50/80">
      {/* NAVBAR */}
      <header className="bg-slate-900 text-white sticky top-0 z-30 shadow-sm border-b border-slate-800">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-amber-500 p-2 rounded-xl">
              <Building2 className="w-5 h-5 text-slate-900" />
            </div>
            <div>
              <h1 className="font-bold text-sm md:text-base tracking-tight leading-tight">
                HOTEL HRIS PORTAL
              </h1>
              <span className="text-[11px] text-slate-400 font-medium flex items-center gap-1">
                {isAdmin ? (
                  <>
                    <ShieldCheck className="w-3.5 h-3.5 text-amber-400" /> Administrator HRD
                  </>
                ) : isHOD ? (
                  <>
                    <Award className="w-3.5 h-3.5 text-amber-400" /> Head of Department ({user.Departemen})
                  </>
                ) : isGM ? (
                  <>
                    <Award className="w-3.5 h-3.5 text-purple-400" /> General Manager
                  </>
                ) : (
                  <>
                    <BadgeCheck className="w-3.5 h-3.5 text-emerald-400" /> Employee Self-Service
                  </>
                )}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => loadDashboard(user.ID_Karyawan, user.Role)}
              className="p-2 text-slate-300 hover:text-white rounded-xl hover:bg-slate-800 transition"
              title="Segarkan Data"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
            </button>
            <button
              onClick={() => {
                setUser(null);
                setShowKaryawanModal(false);
                setShowSaldoModal(false);
              }}
              className="flex items-center gap-1.5 bg-slate-800 hover:bg-red-600 text-slate-200 hover:text-white px-3.5 py-2 rounded-xl text-xs font-semibold transition"
            >
              <LogOut className="w-3.5 h-3.5" />
              Keluar
            </button>
          </div>
        </div>
      </header>

      {/* ==================== TAMPILAN STAFF, HOD, & GM ==================== */}
      {!isAdmin && (
        <main className="max-w-5xl mx-auto px-4 py-6 md:py-8 space-y-6">
          <div className="bg-white rounded-3xl shadow-sm border border-slate-200/80 overflow-hidden">
            {/* Header Standar Audit Perhotelan di Atas Kiri */}
            <div className="bg-slate-50/90 border-b border-slate-200/80 px-6 md:px-7 py-2.5 flex items-center">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-amber-600" />
                <span className="font-sans text-[11px] md:text-xs font-semibold uppercase tracking-[0.14em] text-slate-700">
                  Employee Database Aston Tanjungpinang
                </span>
              </div>
            </div>

            <div className="p-6 md:p-7 flex flex-col lg:flex-row lg:items-start justify-between gap-6">
              {/* Identitas & Detail Staff */}
              <div className="flex flex-col sm:flex-row items-start gap-4">
                <img
                  src={
                    user.Link_Foto ||
                    `https://ui-avatars.com/api/?name=${encodeURIComponent(
                      user.Nama_Lengkap
                    )}&background=0f172a&color=fff`
                  }
                  alt={user.Nama_Lengkap}
                  className="w-20 h-20 md:w-24 md:h-24 rounded-2xl object-cover border-2 border-amber-500/80 shadow-sm shrink-0"
                />
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[11px] font-bold tracking-wider uppercase text-amber-700 bg-amber-100/80 px-2.5 py-0.5 rounded-md">
                      ID: {user.ID_Karyawan}
                    </span>
                    {user.Status_Karyawan && (
                      <span className="text-[11px] font-medium text-slate-600 bg-slate-100 px-2.5 py-0.5 rounded-md">
                        {user.Status_Karyawan}
                      </span>
                    )}
                    {isHOD && (
                      <span className="text-[11px] font-bold text-indigo-700 bg-indigo-100 px-2.5 py-0.5 rounded-md">
                        HOD / Manager
                      </span>
                    )}
                    {isGM && (
                      <span className="text-[11px] font-bold text-purple-700 bg-purple-100 px-2.5 py-0.5 rounded-md">
                        General Manager
                      </span>
                    )}
                  </div>

                  <h2 className="text-xl md:text-2xl font-bold text-slate-900 tracking-tight">
                    {user.Nama_Lengkap}
                  </h2>

                  <div className="space-y-1 pt-0.5 text-xs md:text-sm text-slate-600">
                    <p className="flex items-center gap-2">
                      <Briefcase className="w-4 h-4 text-slate-500 shrink-0" />
                      <span>
                        {user.Jabatan} •{" "}
                        <strong className="text-slate-800">{user.Departemen}</strong>
                      </span>
                    </p>

                    <p className="flex items-center gap-2">
                      <Handshake className="w-4 h-4 text-amber-600 shrink-0" />
                      <span className="font-semibold text-slate-800">
                        {hitungMasaKerja(user.Tanggal_Join)}
                      </span>
                      {user.Tanggal_Join && (
                        <span className="text-[11px] text-slate-400">
                          (Sejak {user.Tanggal_Join})
                        </span>
                      )}
                    </p>

                    {user.Email && user.Email !== "-" && (
                      <p className="flex items-center gap-2">
                        <Mail className="w-4 h-4 text-slate-500 shrink-0" />
                        <span className="text-slate-700 break-all">{user.Email}</span>
                      </p>
                    )}

                    {user.No_HP_Staff && user.No_HP_Staff !== "-" && (
                      <p className="flex items-center gap-2">
                        <Phone className="w-4 h-4 text-slate-500 shrink-0" />
                        <span className="text-slate-700">{user.No_HP_Staff}</span>
                      </p>
                    )}
                  </div>

                  <p className="text-[11px] text-slate-400 pt-1">
                    Seragam: <strong className="text-slate-600">{user.Ukuran_Seragam || "-"}</strong> • Agama: <strong className="text-slate-600">{user.Agama || "-"}</strong> • Status: <strong className="text-slate-600">{user.Status_Pernikahan || "-"}</strong> ({user.Status_Pernikahan === "Belum Menikah" ? 0 : (user.Jumlah_Anak || 0)} Anak)
                  </p>
                </div>
              </div>

              {/* Kartu Saldo Cuti & DP */}
              <div className="grid grid-cols-2 gap-3.5 sm:min-w-[340px] self-stretch lg:self-center">
                <div className="bg-emerald-50/70 border border-emerald-200/80 rounded-2xl p-4 flex flex-col justify-between">
                  <div className="flex items-center justify-between text-emerald-700">
                    <span className="text-[11px] font-bold uppercase tracking-wider">
                      Cuti Tahunan
                    </span>
                    <CalendarDays className="w-4 h-4 opacity-80" />
                  </div>
                  <div className="my-1.5">
                    <span className="text-3xl font-extrabold text-emerald-900">
                      {user.Sisa_Cuti_Tahunan}
                    </span>
                    <span className="text-xs font-semibold text-emerald-700 ml-1">
                      Hari
                    </span>
                  </div>
                  <p className="text-[10px] text-emerald-700/80 leading-tight">
                    +1,25 hr tiap tgl 10
                  </p>
                </div>

                <div className="bg-amber-50/70 border border-amber-200/80 rounded-2xl p-4 flex flex-col justify-between">
                  <div className="flex items-center justify-between text-amber-700">
                    <span className="text-[11px] font-bold uppercase tracking-wider">
                      Saldo DP (Day Off Payment)
                    </span>
                    <Sparkles className="w-4 h-4 opacity-80" />
                  </div>
                  <div className="my-1.5">
                    <span className="text-3xl font-extrabold text-amber-900">
                      {user.Sisa_DP}
                    </span>
                    <span className="text-xs font-semibold text-amber-700 ml-1">
                      Hari
                    </span>
                  </div>
                  <p className="text-[10px] text-amber-700/80 leading-tight">
                    Berlaku maks. 3 bulan
                  </p>
                </div>
              </div>
            </div>

            {dpDetails.length > 0 && (
              <div className="bg-amber-50/90 border-t border-amber-200/70 px-6 py-3 flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold text-amber-900 flex items-center gap-1.5">
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                  Masa Berlaku Saldo DP Anda:
                </span>
                <div className="flex flex-wrap gap-2">
                  {dpDetails.map((dp) => (
                    <span
                      key={dp.ID_DP}
                      className="text-[11px] bg-white border border-amber-200 text-slate-700 px-2.5 py-1 rounded-lg font-medium"
                    >
                      <strong>{dp.Sisa_Aktif} Hari</strong> (Exp:{" "}
                      <span className="text-red-600 font-semibold">{dp.Tanggal_Expired}</span>)
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* NAVIGATION TABS (Otomatis 4 tab jika HOD/GM, 3 tab jika Staff biasa) */}
          <div
            className={`bg-slate-200/70 p-1.5 rounded-2xl grid ${
              isApprover ? "grid-cols-2 sm:grid-cols-4 max-w-3xl" : "grid-cols-3 max-w-xl"
            } gap-1.5 mx-auto`}
          >
            {isApprover && (
              <button
                onClick={() => setActiveTab("team_approval")}
                className={`py-2.5 px-3 rounded-xl text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 transition ${
                  activeTab === "team_approval"
                    ? "bg-white text-slate-900 shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <UserCheck className="w-4 h-4 text-indigo-600" />
                <span>{isHOD ? "Approval Tim" : "Approval HOD"}</span>
                {teamPendingCount > 0 && (
                  <span className="bg-amber-500 text-slate-900 text-[10px] font-bold px-1.5 py-0.5 rounded-full">
                    {teamPendingCount}
                  </span>
                )}
              </button>
            )}

            <button
              onClick={() => setActiveTab("ajukan")}
              className={`py-2.5 px-3 rounded-xl text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 transition ${
                activeTab === "ajukan"
                  ? "bg-white text-slate-900 shadow-sm"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <FileText className="w-4 h-4 text-amber-600" />
              <span>Pengajuan</span>
            </button>

            <button
              onClick={() => setActiveTab("status")}
              className={`py-2.5 px-3 rounded-xl text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 transition ${
                activeTab === "status"
                  ? "bg-white text-slate-900 shadow-sm"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <Clock className="w-4 h-4 text-amber-600" />
              <span>Status</span>
              {pengajuanList.length > 0 && (
                <span className="bg-slate-900 text-white text-[10px] px-1.5 py-0.5 rounded-full">
                  {pengajuanList.length}
                </span>
              )}
            </button>

            <button
              onClick={() => setActiveTab("riwayat")}
              className={`py-2.5 px-3 rounded-xl text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 transition ${
                activeTab === "riwayat"
                  ? "bg-white text-slate-900 shadow-sm"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <History className="w-4 h-4 text-amber-600" />
              <span>Riwayat Saldo</span>
            </button>
          </div>

          {/* TAB KHUSUS APPROVAL TIM (HOD DEPARTEMEN / GENERAL MANAGER) */}
          {isApprover && activeTab === "team_approval" && (
            <div className="bg-white rounded-3xl shadow-sm border border-slate-200/80 p-6 md:p-8 max-w-3xl mx-auto">
              <div className="mb-5">
                <h3 className="text-lg font-bold text-slate-900">
                  {isHOD
                    ? `Persetujuan Tahap 1 — Departemen ${user.Departemen}`
                    : "Persetujuan Tahap 1 — Pengajuan HOD / Manager"}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  {isHOD
                    ? "Pengajuan staf yang Anda setujui akan diteruskan ke HR / HR Manager untuk persetujuan akhir."
                    : "Pengajuan HOD / Manager yang Anda setujui akan diteruskan ke HR / HR Manager untuk persetujuan akhir."}
                </p>
              </div>

              {teamApprovalList.length === 0 ? (
                <div className="text-center py-12 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                  <UserCheck className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                  <p className="text-sm font-medium text-slate-500">
                    Tidak ada pengajuan cuti tim yang menunggu persetujuan Anda.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {teamApprovalList.map((req) => {
                    const canAct =
                      (isHOD && req.Status === "Pending HOD") ||
                      (isGM && req.Status === "Pending GM");
                    const reqIsClaim =
                      req.Jenis_Cuti === "Klaim Saldo DP (Masuk Hari Libur)";
                    const labelReq = reqIsClaim
                      ? "Pengajuan DP (Day Off Payment)"
                      : req.Jenis_Cuti === "Day Off Payment (DP)"
                      ? "Saldo DP (Day Off Payment)"
                      : req.Jenis_Cuti;

                    return (
                      <div
                        key={req.ID_Pengajuan}
                        className="p-4 rounded-2xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                      >
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-bold text-sm text-slate-900">
                              {req.Nama}
                            </span>
                            <span className="text-xs bg-slate-100 px-2 py-0.5 rounded text-slate-600">
                              {req.Departemen}
                            </span>
                            <span className="text-xs font-semibold bg-amber-100 text-amber-800 px-2.5 py-0.5 rounded">
                              {labelReq} ({req.Jumlah_Hari} Hari)
                            </span>
                          </div>
                          <p className="text-xs text-slate-600">
                            Tanggal: <strong>{req.Tanggal_Mulai}</strong> s/d{" "}
                            <strong>{req.Tanggal_Selesai}</strong>
                            {req.PIC_Pengganti && req.PIC_Pengganti !== "-" && (
                              <>
                                {" "}• Pengganti: <strong>{req.PIC_Pengganti}</strong>
                              </>
                            )}
                          </p>
                          <p className="text-xs text-slate-500">"{req.Alasan}"</p>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          {canAct ? (
                            <>
                              <button
                                onClick={() =>
                                  handleProsesCuti(
                                    req.ID_Pengajuan,
                                    "Approved",
                                    req.Jenis_Cuti,
                                    isHOD ? "HOD" : "GM"
                                  )
                                }
                                className="bg-emerald-600 hover:bg-emerald-700 text-white px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5"
                              >
                                <CheckCircle2 className="w-4 h-4" />
                                Approve & Teruskan ke HR
                              </button>
                              <button
                                onClick={() =>
                                  handleProsesCuti(
                                    req.ID_Pengajuan,
                                    "Rejected",
                                    req.Jenis_Cuti,
                                    isHOD ? "HOD" : "GM"
                                  )
                                }
                                className="bg-red-600 hover:bg-red-700 text-white px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5"
                              >
                                <XCircle className="w-4 h-4" />
                                Reject
                              </button>
                            </>
                          ) : (
                            renderStatusBadge(req.Status)
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* TAB PENGAJUAN CUTI / DP PRIBADI */}
          {activeTab === "ajukan" && (
            <div className="bg-white rounded-3xl shadow-sm border border-slate-200/80 p-6 md:p-8 max-w-2xl mx-auto">
              <div className="mb-6">
                <h3 className="text-lg font-bold text-slate-900">
                  {isKlaimDP
                    ? "Formulir Pengajuan DP (Day Off Payment)"
                    : "Formulir Pengajuan Cuti / Saldo DP"}
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  Alur persetujuan Anda:{" "}
                  <strong className="text-slate-700">
                    {isHOD
                      ? "1. General Manager (GM) → 2. HR / HR Manager (Final)"
                      : isGM
                      ? "1. HR / HR Manager (Pencatatan Akhir)"
                      : `1. HOD ${user.Departemen} → 2. HR / HR Manager (Final)`}
                  </strong>
                </p>
              </div>

              <form onSubmit={handleAjukanCuti} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Jenis Pengajuan
                  </label>
                  <select
                    value={formCuti.Jenis_Cuti}
                    onChange={(e) =>
                      setFormCuti({ ...formCuti, Jenis_Cuti: e.target.value })
                    }
                    className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm bg-slate-50/50 focus:bg-white focus:ring-2 focus:ring-amber-500 focus:outline-none transition font-medium"
                  >
                    <optgroup label="Pengajuan Libur / Cuti (Memotong Saldo)">
                      <option value="Cuti Tahunan">
                        Cuti Tahunan (Saldo: {user.Sisa_Cuti_Tahunan} Hari)
                      </option>
                      <option
                        value="Day Off Payment (DP)"
                        disabled={!hasSaldoDP}
                      >
                        {hasSaldoDP
                          ? `Saldo DP (Day Off Payment) (Saldo: ${user.Sisa_DP} Hari)`
                          : "Saldo DP (Day Off Payment) (Saldo: 0 Hari - Tidak Dapat Dipilih)"}
                      </option>
                      {/* Disembunyikan sementara:
                      <option value="Cuti Sakit">Cuti Sakit (Wajib Surat Dokter)</option>
                      <option value="Cuti Khusus">Cuti Khusus (Menikah / Kedukaan)</option>
                      */}
                    </optgroup>

                    {canClaimDP && (
                      <optgroup label="Pengajuan DP (Menambah Saldo Setelah Approve HR)">
                        <option value="Klaim Saldo DP (Masuk Hari Libur)">
                          Pengajuan DP (Day Off Payment)
                        </option>
                      </optgroup>
                    )}
                  </select>
                </div>

                {isKlaimDP && (
                  <div className="bg-teal-50 border border-teal-200 rounded-2xl p-3.5 flex items-start gap-2.5 text-xs text-teal-900">
                    <Info className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-bold">Info Pengajuan DP ({user.Status_Karyawan})</p>
                      <p className="text-teal-800 mt-0.5">
                        Isi tanggal saat Anda masuk bekerja di hari libur. Setelah diverifikasi & di-<strong>Approve</strong> hingga tahap akhir HR, Saldo DP otomatis bertambah di dashboard Anda (berlaku 3 bulan).
                      </p>
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      {isKlaimDP ? "Tanggal Masuk Hari Libur (Mulai)" : "Tanggal Mulai"}
                    </label>
                    <input
                      type="date"
                      required
                      min={minBackdate}
                      value={formCuti.Tanggal_Mulai}
                      onChange={(e) =>
                        setFormCuti({ ...formCuti, Tanggal_Mulai: e.target.value })
                      }
                      className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm focus:ring-2 focus:ring-amber-500 focus:outline-none"
                    />
                    <p className="text-[10px] text-slate-400 mt-1">
                      Maks. backdate 10 hari ({minBackdate})
                    </p>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      {isKlaimDP ? "Tanggal Masuk Hari Libur (Selesai)" : "Tanggal Selesai"}
                    </label>
                    <input
                      type="date"
                      required
                      min={formCuti.Tanggal_Mulai || minBackdate}
                      value={formCuti.Tanggal_Selesai}
                      onChange={(e) =>
                        setFormCuti({ ...formCuti, Tanggal_Selesai: e.target.value })
                      }
                      className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm focus:ring-2 focus:ring-amber-500 focus:outline-none"
                    />
                  </div>
                </div>

                <div className={`grid grid-cols-1 ${isKlaimDP ? "" : "sm:grid-cols-2"} gap-4`}>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      {isKlaimDP ? "Jumlah Hari DP yang Diajukan" : "Durasi (Hari)"}
                    </label>
                    <input
                      type="number"
                      min={1}
                      step={1}
                      required
                      value={formCuti.Jumlah_Hari}
                      onKeyDown={(e) => {
                        if (e.key === "." || e.key === "," || e.key === "-" || e.key === "e") {
                          e.preventDefault();
                        }
                      }}
                      onChange={(e) => {
                        const val = Math.max(1, Math.floor(Number(e.target.value) || 1));
                        setFormCuti({
                          ...formCuti,
                          Jumlah_Hari: val,
                        });
                      }}
                      className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm bg-slate-50 font-bold text-slate-800"
                    />
                  </div>

                  {!isKlaimDP && (
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                        Rekan Pengganti Shift <span className="text-slate-400 font-normal">(Opsional)</span>
                      </label>
                      <select
                        value={formCuti.PIC_Pengganti}
                        onChange={(e) =>
                          setFormCuti({ ...formCuti, PIC_Pengganti: e.target.value })
                        }
                        className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm focus:ring-2 focus:ring-amber-500 focus:outline-none"
                      >
                        <option value="">-- Tidak Ada / Opsional --</option>
                        {rekanDept.map((r) => (
                          <option key={r.ID_Karyawan} value={r.Nama_Lengkap}>
                            {r.Nama_Lengkap} ({r.Jabatan})
                          </option>
                        ))}
                        <option value="Arranged by Supervisor">
                          Diatur Supervisor / MOD
                        </option>
                      </select>
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    {isKlaimDP ? "Keterangan Hari Libur / Shift Masuk" : "Alasan / Keterangan"}
                  </label>
                  <textarea
                    rows={3}
                    required
                    placeholder={
                      isKlaimDP
                        ? "Contoh: Masuk full shift pada Public Holiday Hari Raya / Natal..."
                        : "Contoh: Keperluan keluarga di luar kota..."
                    }
                    value={formCuti.Alasan}
                    onChange={(e) =>
                      setFormCuti({ ...formCuti, Alasan: e.target.value })
                    }
                    className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm focus:ring-2 focus:ring-amber-500 focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className={`w-full text-white font-semibold py-3 rounded-xl transition flex items-center justify-center gap-2 shadow-sm disabled:opacity-50 ${
                    isKlaimDP
                      ? "bg-teal-600 hover:bg-teal-700"
                      : "bg-slate-900 hover:bg-amber-600"
                  }`}
                >
                  <Send className="w-4 h-4" />
                  {loading
                    ? "Mengirim..."
                    : isHOD
                    ? "Kirim Pengajuan ke General Manager"
                    : isGM
                    ? "Kirim Pengajuan ke HRD"
                    : `Kirim Pengajuan ke HOD ${user.Departemen}`}
                </button>
              </form>
            </div>
          )}

          {/* TAB STATUS PENGAJUAN PRIBADI */}
          {activeTab === "status" && (
            <div className="bg-white rounded-3xl shadow-sm border border-slate-200/80 p-6 md:p-8 max-w-3xl mx-auto">
              <div className="mb-5">
                <h3 className="text-lg font-bold text-slate-900">
                  Status Pengajuan Cuti & DP Anda
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Pantau progres persetujuan dari HOD / GM hingga persetujuan akhir HRD.
                </p>
              </div>

              {pengajuanList.length === 0 ? (
                <div className="text-center py-12 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                  <Clock className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                  <p className="text-sm font-medium text-slate-500">
                    Belum ada pengajuan cuti atau DP.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {pengajuanList.map((item) => {
                    const itemIsClaim =
                      item.Jenis_Cuti === "Klaim Saldo DP (Masuk Hari Libur)";
                    const labelJenis = itemIsClaim
                      ? "Pengajuan DP (Day Off Payment)"
                      : item.Jenis_Cuti === "Day Off Payment (DP)"
                      ? "Saldo DP (Day Off Payment)"
                      : item.Jenis_Cuti;
                    return (
                      <div
                        key={item.ID_Pengajuan}
                        className="p-4 rounded-2xl border border-slate-200 hover:border-slate-300 transition flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-bold text-sm text-slate-900">
                              {labelJenis}
                            </span>
                            <span
                              className={`text-xs px-2.5 py-0.5 rounded-md font-semibold ${
                                itemIsClaim
                                  ? "bg-teal-100 text-teal-800"
                                  : "bg-slate-100 text-slate-700"
                              }`}
                            >
                              {itemIsClaim
                                ? `+${item.Jumlah_Hari} Hari DP`
                                : `${item.Jumlah_Hari} Hari`}
                            </span>
                          </div>
                          <p className="text-xs text-slate-600">
                            {item.Tanggal_Mulai} s/d {item.Tanggal_Selesai}
                            {item.PIC_Pengganti && item.PIC_Pengganti !== "-" && (
                              <>
                                {" "}• Pengganti:{" "}
                                <strong className="text-slate-800">{item.PIC_Pengganti}</strong>
                              </>
                            )}
                          </p>
                          <p className="text-xs text-slate-500">"{item.Alasan}"</p>

                          {/* Info Tahap 1 (HOD / GM) */}
                          {item.Approval_Tahap_1 && item.Approval_Tahap_1 !== "-" && (
                            <p className="text-xs text-indigo-800 bg-indigo-50 px-2.5 py-1 rounded-lg inline-block mt-1 mr-1.5">
                              Tahap 1: <strong>{item.Approval_Tahap_1}</strong>
                              {item.Catatan_Tahap_1 && item.Catatan_Tahap_1 !== "-"
                                ? ` (${item.Catatan_Tahap_1})`
                                : ""}
                            </p>
                          )}

                          {/* Info Tahap Final (HR) */}
                          {item.Catatan_HR && item.Catatan_HR !== "-" && (
                            <p className="text-xs text-amber-800 bg-amber-50 px-2.5 py-1 rounded-lg inline-block mt-1">
                              Catatan HR: <strong>{item.Catatan_HR}</strong>
                            </p>
                          )}
                        </div>

                        <div className="self-start sm:self-center shrink-0">
                          {renderStatusBadge(item.Status)}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* TAB RIWAYAT MUTASI SALDO */}
          {activeTab === "riwayat" && (
            <div className="bg-white rounded-3xl shadow-sm border border-slate-200/80 p-6 md:p-8 max-w-3xl mx-auto">
              <div className="mb-5">
                <h3 className="text-lg font-bold text-slate-900">
                  Riwayat Mutasi Cuti & Saldo DP
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Catatan penambahan bulanan, pengajuan DP disetujui, pemakaian cuti, dan DP kedaluwarsa.
                </p>
              </div>

              {logList.length === 0 ? (
                <div className="text-center py-12 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                  <History className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                  <p className="text-sm font-medium text-slate-500">
                    Belum ada catatan mutasi saldo.
                  </p>
                </div>
              ) : (
                <div className="divide-y divide-slate-100">
                  {logList.map((log, i) => (
                    <div
                      key={i}
                      className="py-3.5 flex items-center justify-between gap-4"
                    >
                      <div>
                        <p className="text-sm font-semibold text-slate-800">
                          {log.Tipe_Transaksi}
                        </p>
                        <p className="text-xs text-slate-500 mt-0.5">
                          {log.Tanggal} • {log.Keterangan_HR}
                        </p>
                      </div>
                      <span
                        className={`font-bold text-sm px-3 py-1 rounded-xl shrink-0 ${
                          Number(log.Jumlah) >= 0
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-red-50 text-red-700"
                        }`}
                      >
                        {Number(log.Jumlah) > 0 ? `+${log.Jumlah}` : log.Jumlah} Hari
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </main>
      )}

      {/* ==================== TAMPILAN KHUSUS ADMIN / HR ==================== */}
      {isAdmin && (
        <main className="max-w-7xl mx-auto p-4 md:p-6 space-y-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
              <p className="text-xs text-slate-500">Total Karyawan Hotel</p>
              <p className="text-2xl font-extrabold text-slate-800 mt-1">
                {karyawanList.length}
              </p>
            </div>
            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
              <p className="text-xs text-slate-500">Siap Approval Final HR</p>
              <p className="text-2xl font-extrabold text-blue-600 mt-1">
                {hrPendingCount}
              </p>
            </div>
            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
              <p className="text-xs text-slate-500">Total Saldo DP Aktif</p>
              <p className="text-2xl font-extrabold text-teal-600 mt-1">
                {karyawanList.reduce((acc, k) => acc + Number(k.Sisa_DP || 0), 0)} Hari
              </p>
            </div>
            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
              <p className="text-xs text-slate-500">Accrual Cuti Tahunan</p>
              <p className="text-lg font-extrabold text-emerald-600 mt-1">
                +1,25 Hr / Tgl 10
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
            <button
              onClick={() => setActiveTab("karyawan")}
              className={`px-4 py-2 rounded-xl text-sm font-semibold flex items-center gap-2 ${
                activeTab === "karyawan"
                  ? "bg-slate-900 text-white"
                  : "bg-white text-slate-600 border border-slate-200"
              }`}
            >
              <Users className="w-4 h-4" />
              Database Karyawan
            </button>
            <button
              onClick={() => setActiveTab("approval")}
              className={`px-4 py-2 rounded-xl text-sm font-semibold flex items-center gap-2 ${
                activeTab === "approval"
                  ? "bg-slate-900 text-white"
                  : "bg-white text-slate-600 border border-slate-200"
              }`}
            >
              <UserCheck className="w-4 h-4" />
              Approval Final HR & Monitoring
              {hrPendingCount > 0 && (
                <span className="bg-amber-500 text-slate-900 text-xs px-2 py-0.5 rounded-full font-bold">
                  {hrPendingCount} Siap HR
                </span>
              )}
              {allUnfinishedCount > hrPendingCount && (
                <span className="bg-slate-200 text-slate-700 text-[11px] px-2 py-0.5 rounded-full font-semibold">
                  +{allUnfinishedCount - hrPendingCount} di HOD/GM
                </span>
              )}
            </button>
            <button
              onClick={() => setActiveTab("dp_batches")}
              className={`px-4 py-2 rounded-xl text-sm font-semibold flex items-center gap-2 ${
                activeTab === "dp_batches"
                  ? "bg-slate-900 text-white"
                  : "bg-white text-slate-600 border border-slate-200"
              }`}
            >
              <Sparkles className="w-4 h-4" />
              Monitoring Expired DP (3 Bln)
            </button>
            <button
              onClick={() => setActiveTab("logs")}
              className={`px-4 py-2 rounded-xl text-sm font-semibold flex items-center gap-2 ${
                activeTab === "logs"
                  ? "bg-slate-900 text-white"
                  : "bg-white text-slate-600 border border-slate-200"
              }`}
            >
              <History className="w-4 h-4" />
              Log Mutasi Cuti/DP
            </button>
          </div>

          {activeTab === "karyawan" && (
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
              <div className="p-4 border-b border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-3">
                <select
                  value={filterDept}
                  onChange={(e) => setFilterDept(e.target.value)}
                  className="border border-slate-300 rounded-xl px-3 py-2 text-sm"
                >
                  <option value="ALL">Semua Departemen</option>
                  {DEPARTEMEN_HOTEL.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    onClick={handleRunAccrual}
                    disabled={loading}
                    title="Tambahkan +1.25 hari cuti tahunan bulan ini untuk semua staf Tetap/Kontrak"
                    className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2.5 rounded-xl text-sm font-semibold flex items-center gap-2 shadow-sm disabled:opacity-50"
                  >
                    <CalendarPlus className="w-4 h-4" />
                    +1.25 Cuti Bulanan (Tgl 10)
                  </button>

                  <button
                    onClick={() => {
                      setIsEditMode(false);
                      setFormKaryawan({
                        ID_Karyawan: generateNextId(),
                        NIK_KTP: "",
                        Nama_Lengkap: "",
                        Departemen: "Front Office",
                        Jabatan: "",
                        Status_Karyawan: "PKWT (Kontrak)",
                        Tanggal_Join: new Date().toISOString().split("T")[0],
                        Email: "",
                        No_HP_Staff: "",
                        No_HP_Darurat: "",
                        Ukuran_Seragam: "L",
                        Sertifikat_Khusus: "",
                        PIN_Login: "123456",
                        Role: "STAFF",
                        Sisa_Cuti_Tahunan: 12,
                        Sisa_DP: 0,
                        Link_Foto: "",
                        fotoBase64: "",
                        Agama: "Islam",
                        Status_Pernikahan: "Belum Menikah",
                        Jumlah_Anak: 0,
                      });
                      setShowKaryawanModal(true);
                    }}
                    className="bg-amber-600 hover:bg-amber-700 text-white px-4 py-2.5 rounded-xl text-sm font-semibold flex items-center gap-2 shadow-sm"
                  >
                    <Plus className="w-4 h-4" />
                    Tambah Karyawan Baru
                  </button>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-100 text-slate-600 text-xs uppercase">
                      <th className="p-3.5">Karyawan</th>
                      <th className="p-3.5">Departemen & Masa Kerja</th>
                      <th className="p-3.5">Kontak & Info Personal</th>
                      <th className="p-3.5 text-center">Cuti Tahunan</th>
                      <th className="p-3.5 text-center">Saldo DP</th>
                      <th className="p-3.5 text-right">Aksi HR</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 text-sm">
                    {filteredKaryawan.map((emp) => {
                      const empRole = String(emp.Role || "STAFF").toUpperCase();
                      return (
                        <tr key={emp.ID_Karyawan} className="hover:bg-slate-50">
                          <td className="p-3.5">
                            <div className="flex items-center gap-3">
                              <img
                                src={
                                  emp.Link_Foto ||
                                  `https://ui-avatars.com/api/?name=${encodeURIComponent(
                                    emp.Nama_Lengkap
                                  )}&background=0f172a&color=fff`
                                }
                                alt={emp.Nama_Lengkap}
                                className="w-11 h-11 rounded-full object-cover border border-slate-300"
                              />
                              <div>
                                <div className="flex items-center gap-1.5">
                                  <p className="font-bold text-slate-800">
                                    {emp.Nama_Lengkap}
                                  </p>
                                  <span
                                    className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                                      empRole === "HR"
                                        ? "bg-indigo-100 text-indigo-700"
                                        : empRole === "HOD"
                                        ? "bg-amber-100 text-amber-800"
                                        : empRole === "GM"
                                        ? "bg-purple-100 text-purple-700"
                                        : "bg-slate-100 text-slate-600"
                                    }`}
                                  >
                                    {empRole}
                                  </span>
                                </div>
                                <p className="text-xs text-slate-500">
                                  {emp.ID_Karyawan} • PIN: {emp.PIN_Login}
                                </p>
                              </div>
                            </div>
                          </td>
                          <td className="p-3.5">
                            <span className="font-semibold text-slate-700 block">
                              {emp.Departemen} — {emp.Jabatan}
                            </span>
                            <span className="text-xs text-amber-700 font-semibold block mt-0.5">
                              Masa Kerja: {hitungMasaKerja(emp.Tanggal_Join)}
                            </span>
                            <span className="text-[11px] font-medium text-slate-600 bg-slate-100 px-2 py-0.5 rounded inline-block mt-0.5">
                              {emp.Status_Karyawan || "Belum diatur"}
                            </span>
                          </td>
                          <td className="p-3.5 text-xs text-slate-600 space-y-0.5">
                            <p>
                              Email: <strong>{emp.Email || "-"}</strong>
                            </p>
                            <p>
                              HP Staff: <strong>{emp.No_HP_Staff || "-"}</strong> • Darurat:{" "}
                              {emp.No_HP_Darurat || "-"}
                            </p>
                            <p>
                              Agama: <strong>{emp.Agama || "-"}</strong> |{" "}
                              <strong>{emp.Status_Pernikahan || "-"}</strong> (
                              {emp.Status_Pernikahan === "Belum Menikah"
                                ? 0
                                : emp.Jumlah_Anak || 0}{" "}
                              Anak) • Seragam: <strong>{emp.Ukuran_Seragam || "-"}</strong>
                            </p>
                          </td>
                          <td className="p-3.5 text-center">
                            <span className="bg-emerald-100 text-emerald-800 font-bold px-2.5 py-1 rounded-lg">
                              {emp.Sisa_Cuti_Tahunan} Hari
                            </span>
                          </td>
                          <td className="p-3.5 text-center">
                            <span className="bg-amber-100 text-amber-800 font-bold px-2.5 py-1 rounded-lg">
                              {emp.Sisa_DP} Hari
                            </span>
                          </td>
                          <td className="p-3.5 text-right space-x-1.5">
                            <button
                              onClick={() => {
                                setFormSaldo({
                                  ID_Karyawan: emp.ID_Karyawan,
                                  Nama_Lengkap: emp.Nama_Lengkap,
                                  Jenis_Saldo: "DP",
                                  Tanggal_Dapat: new Date().toISOString().split("T")[0],
                                  Jumlah: 1,
                                  Keterangan: "Extra Off / Masuk Public Holiday",
                                });
                                setShowSaldoModal(true);
                              }}
                              className="bg-teal-50 hover:bg-teal-100 text-teal-700 px-2.5 py-1.5 rounded-lg text-xs font-semibold"
                            >
                              + DP / Cuti
                            </button>
                            <button
                              onClick={() => {
                                const statusNikah =
                                  emp.Status_Pernikahan || "Belum Menikah";
                                setIsEditMode(true);
                                setFormKaryawan({
                                  ...emp,
                                  Email: emp.Email || "",
                                  No_HP_Staff: emp.No_HP_Staff || "",
                                  Status_Karyawan: emp.Status_Karyawan || "PKWTT (Tetap)",
                                  Agama: emp.Agama || "Islam",
                                  Status_Pernikahan: statusNikah,
                                  Jumlah_Anak:
                                    statusNikah === "Belum Menikah"
                                      ? 0
                                      : Number(emp.Jumlah_Anak || 0),
                                  fotoBase64: "",
                                });
                                setShowKaryawanModal(true);
                              }}
                              className="p-1.5 text-slate-600 hover:bg-slate-200 rounded-lg inline-flex"
                            >
                              <Edit3 className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() =>
                                handleDeleteKaryawan(emp.ID_Karyawan, emp.Nama_Lengkap)
                              }
                              className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg inline-flex"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === "approval" && (
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 space-y-4">
              <div>
                <h3 className="font-bold text-slate-800">
                  Approval Final HR & Monitoring Persetujuan HOD / GM
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Tombol <strong>Approve Final HR</strong> aktif setelah pengajuan disetujui oleh HOD Departemen (untuk Staff) atau General Manager (untuk HOD/Manager).
                </p>
              </div>
              {pengajuanList.length === 0 ? (
                <p className="text-sm text-slate-400">Belum ada pengajuan masuk.</p>
              ) : (
                <div className="space-y-3">
                  {pengajuanList.map((req) => {
                    const reqIsClaim =
                      req.Jenis_Cuti === "Klaim Saldo DP (Masuk Hari Libur)";
                    const labelReq = reqIsClaim
                      ? "Pengajuan DP (Day Off Payment)"
                      : req.Jenis_Cuti === "Day Off Payment (DP)"
                      ? "Saldo DP (Day Off Payment)"
                      : req.Jenis_Cuti;

                    const isReadyForHR =
                      req.Status === "Pending HR" || req.Status === "Pending";
                    const isWaitingStage1 =
                      req.Status === "Pending HOD" || req.Status === "Pending GM";

                    return (
                      <div
                        key={req.ID_Pengajuan}
                        className={`p-4 border rounded-xl flex flex-col md:flex-row md:items-center justify-between gap-4 ${
                          reqIsClaim
                            ? "border-teal-200 bg-teal-50/30"
                            : isReadyForHR
                            ? "border-blue-200 bg-blue-50/20"
                            : "border-slate-200"
                        }`}
                      >
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-bold text-slate-800">{req.Nama}</span>
                            <span className="text-xs bg-slate-100 px-2 py-0.5 rounded text-slate-600">
                              {req.Departemen}
                            </span>
                            <span
                              className={`text-xs font-semibold px-2.5 py-0.5 rounded ${
                                reqIsClaim
                                  ? "bg-teal-600 text-white"
                                  : "bg-amber-100 text-amber-800"
                              }`}
                            >
                              {reqIsClaim
                                ? `+PENGAJUAN DP (+${req.Jumlah_Hari} Hari)`
                                : `${labelReq} (${req.Jumlah_Hari} Hari)`}
                            </span>
                          </div>
                          <p className="text-xs text-slate-600 mt-1">
                            {reqIsClaim ? "Tanggal Masuk Libur:" : "Tanggal:"}{" "}
                            <strong>{req.Tanggal_Mulai}</strong> s/d{" "}
                            <strong>{req.Tanggal_Selesai}</strong>
                            {!reqIsClaim && (
                              <>
                                {" "} | Pengganti Shift:{" "}
                                <strong>{req.PIC_Pengganti || "-"}</strong>
                              </>
                            )}
                          </p>
                          <p className="text-xs text-slate-500 mt-0.5">
                            Keterangan: {req.Alasan}
                          </p>

                          {/* Info Persetujuan Tahap 1 */}
                          {req.Approval_Tahap_1 && req.Approval_Tahap_1 !== "-" && (
                            <p className="text-xs text-indigo-800 bg-indigo-50 px-2.5 py-1 rounded-lg inline-block mt-1.5">
                              Disetujui Tahap 1 oleh:{" "}
                              <strong>{req.Approval_Tahap_1}</strong>
                              {req.Catatan_Tahap_1 && req.Catatan_Tahap_1 !== "-"
                                ? ` — "${req.Catatan_Tahap_1}"`
                                : ""}
                            </p>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          {isReadyForHR ? (
                            <>
                              <button
                                onClick={() =>
                                  handleProsesCuti(
                                    req.ID_Pengajuan,
                                    "Approved",
                                    req.Jenis_Cuti,
                                    "HR"
                                  )
                                }
                                className="bg-emerald-600 hover:bg-emerald-700 text-white px-3.5 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 shadow-sm"
                              >
                                <CheckCircle2 className="w-4 h-4" />
                                {reqIsClaim
                                  ? "Approve Final (+Saldo DP)"
                                  : "Approve Final HR"}
                              </button>
                              <button
                                onClick={() =>
                                  handleProsesCuti(
                                    req.ID_Pengajuan,
                                    "Rejected",
                                    req.Jenis_Cuti,
                                    "HR"
                                  )
                                }
                                className="bg-red-600 hover:bg-red-700 text-white px-3 py-2 rounded-lg text-xs font-semibold flex items-center gap-1"
                              >
                                <XCircle className="w-4 h-4" />
                                Reject
                              </button>
                            </>
                          ) : isWaitingStage1 ? (
                            <div className="flex items-center gap-2">
                              {renderStatusBadge(req.Status)}
                              <button
                                onClick={() =>
                                  handleProsesCuti(
                                    req.ID_Pengajuan,
                                    "Approved",
                                    req.Jenis_Cuti,
                                    "HR"
                                  )
                                }
                                title="Bypass HR jika HOD/GM berhalangan"
                                className="text-[11px] text-slate-500 hover:text-emerald-700 underline px-2 py-1"
                              >
                                Bypass HR
                              </button>
                            </div>
                          ) : (
                            renderStatusBadge(req.Status)
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {activeTab === "dp_batches" && (
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
              <h3 className="font-bold text-slate-800 mb-1">
                Monitoring Masa Berlaku Saldo DP Karyawan (Maksimal 3 Bulan)
              </h3>
              <p className="text-xs text-slate-500 mb-4">
                Saldo DP diurutkan dari tanggal kedaluwarsa terdekat (FIFO) dan otomatis hangus melewati tanggal expired.
              </p>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="bg-slate-100 text-xs uppercase text-slate-600">
                      <th className="p-3">Karyawan</th>
                      <th className="p-3">Tanggal Diperoleh</th>
                      <th className="p-3">Batas Berlaku (3 Bln)</th>
                      <th className="p-3 text-center">Sisa Aktif</th>
                      <th className="p-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {dpDetails.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="p-4 text-center text-slate-400">
                          Belum ada catatan saldo DP aktif.
                        </td>
                      </tr>
                    ) : (
                      dpDetails
                        .sort((a, b) => a.Tanggal_Expired.localeCompare(b.Tanggal_Expired))
                        .map((d) => (
                          <tr key={d.ID_DP}>
                            <td className="p-3 font-semibold">
                              {d.Nama} ({d.ID_Karyawan})
                            </td>
                            <td className="p-3 text-xs">{d.Tanggal_Dapat}</td>
                            <td className="p-3 text-xs font-bold text-red-600">
                              {d.Tanggal_Expired}
                            </td>
                            <td className="p-3 text-center font-bold">
                              {d.Sisa_Aktif} Hari
                            </td>
                            <td className="p-3">
                              <span className="bg-emerald-100 text-emerald-700 text-xs font-bold px-2.5 py-0.5 rounded-full">
                                {d.Status_DP}
                              </span>
                            </td>
                          </tr>
                        ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === "logs" && (
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
              <h3 className="font-bold text-slate-800 mb-4">
                Riwayat Audit Penambahan, Pemotongan & Hangus Cuti / DP
              </h3>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="bg-slate-100 text-xs uppercase text-slate-600">
                      <th className="p-3">Tanggal</th>
                      <th className="p-3">Karyawan</th>
                      <th className="p-3">Tipe Transaksi</th>
                      <th className="p-3">Jumlah</th>
                      <th className="p-3">Keterangan HR</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {logList.map((l, idx) => (
                      <tr key={idx}>
                        <td className="p-3 text-xs text-slate-500">{l.Tanggal}</td>
                        <td className="p-3 font-semibold">{l.Nama}</td>
                        <td className="p-3">{l.Tipe_Transaksi}</td>
                        <td
                          className={`p-3 font-bold ${
                            Number(l.Jumlah) >= 0 ? "text-emerald-600" : "text-red-600"
                          }`}
                        >
                          {Number(l.Jumlah) > 0 ? `+${l.Jumlah}` : l.Jumlah}
                        </td>
                        <td className="p-3 text-xs text-slate-600">{l.Keterangan_HR}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </main>
      )}

      {/* ==================== MODAL TAMBAH / EDIT KARYAWAN (KHUSUS ADMIN) ==================== */}
      {isAdmin && showKaryawanModal && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 space-y-4 my-8 max-h-[90vh] overflow-y-auto">
            <h3 className="font-bold text-lg text-slate-800">
              {isEditMode ? "Edit Data Karyawan" : "Tambah Karyawan Hotel Baru"}
            </h3>

            <form onSubmit={handleSaveKaryawan} className="space-y-4">
              <div className="flex items-center gap-4 bg-slate-50 p-3 rounded-xl border border-slate-200">
                <img
                  src={
                    formKaryawan.fotoBase64 ||
                    formKaryawan.Link_Foto ||
                    "https://ui-avatars.com/api/?name=Foto+Staff&background=cbd5e1&color=334155"
                  }
                  alt="Preview"
                  className="w-16 h-16 rounded-full object-cover border"
                />
                <div>
                  <label className="cursor-pointer bg-slate-800 hover:bg-slate-900 text-white text-xs font-semibold px-3 py-2 rounded-lg inline-flex items-center gap-2">
                    <Camera className="w-4 h-4" />
                    Upload Foto Karyawan
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleFotoUpload}
                      className="hidden"
                    />
                  </label>
                  <p className="text-[11px] text-slate-500 mt-1">
                    Otomatis tersimpan ke folder Google Drive HRD.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-600">
                    ID Karyawan (Login)
                  </label>
                  <input
                    type="text"
                    required
                    disabled={isEditMode}
                    value={formKaryawan.ID_Karyawan}
                    onChange={(e) =>
                      setFormKaryawan({ ...formKaryawan, ID_Karyawan: e.target.value })
                    }
                    className="w-full border rounded-xl px-3 py-2 text-sm uppercase bg-slate-50 font-bold"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="text-xs font-semibold text-slate-600">
                    Nama Lengkap
                  </label>
                  <input
                    type="text"
                    required
                    value={formKaryawan.Nama_Lengkap}
                    onChange={(e) =>
                      setFormKaryawan({ ...formKaryawan, Nama_Lengkap: e.target.value })
                    }
                    className="w-full border rounded-xl px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-600">
                    Departemen Hotel
                  </label>
                  <select
                    value={formKaryawan.Departemen}
                    onChange={(e) =>
                      setFormKaryawan({ ...formKaryawan, Departemen: e.target.value })
                    }
                    className="w-full border rounded-xl px-3 py-2 text-sm"
                  >
                    {DEPARTEMEN_HOTEL.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-600">Jabatan</label>
                  <input
                    type="text"
                    required
                    placeholder="Contoh: GSA / FO Manager / General Manager"
                    value={formKaryawan.Jabatan}
                    onChange={(e) =>
                      setFormKaryawan({ ...formKaryawan, Jabatan: e.target.value })
                    }
                    className="w-full border rounded-xl px-3 py-2 text-sm"
                  />
                </div>
              </div>

              {/* Kontak Staff: Email & No HP Staff */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-600">
                    Email Staff
                  </label>
                  <input
                    type="email"
                    required
                    placeholder="contoh: staff@hotel.com"
                    value={formKaryawan.Email}
                    onChange={(e) =>
                      setFormKaryawan({ ...formKaryawan, Email: e.target.value })
                    }
                    className="w-full border rounded-xl px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-600">
                    No HP Staff (WhatsApp)
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Contoh: +6282283110609"
                    value={formKaryawan.No_HP_Staff}
                    onChange={(e) =>
                      setFormKaryawan({ ...formKaryawan, No_HP_Staff: e.target.value })
                    }
                    className="w-full border rounded-xl px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-600">
                    Status Kerja
                  </label>
                  <select
                    value={formKaryawan.Status_Karyawan}
                    onChange={(e) =>
                      setFormKaryawan({
                        ...formKaryawan,
                        Status_Karyawan: e.target.value,
                      })
                    }
                    className="w-full border rounded-xl px-3 py-2 text-sm"
                  >
                    {STATUS_KARYAWAN_LIST.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-600">
                    Tanggal Join
                  </label>
                  <input
                    type="date"
                    required
                    value={formKaryawan.Tanggal_Join}
                    onChange={(e) =>
                      setFormKaryawan({ ...formKaryawan, Tanggal_Join: e.target.value })
                    }
                    className="w-full border rounded-xl px-3 py-2 text-sm"
                  />
                  {formKaryawan.Tanggal_Join && (
                    <p className="text-[10px] text-amber-700 font-semibold mt-0.5">
                      Masa kerja: {hitungMasaKerja(formKaryawan.Tanggal_Join)}
                    </p>
                  )}
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-600">
                    Ukuran Seragam
                  </label>
                  <select
                    value={formKaryawan.Ukuran_Seragam}
                    onChange={(e) =>
                      setFormKaryawan({
                        ...formKaryawan,
                        Ukuran_Seragam: e.target.value,
                      })
                    }
                    className="w-full border rounded-xl px-3 py-2 text-sm"
                  >
                    {["XS", "S", "M", "L", "XL", "XXL", "XXXL"].map((u) => (
                      <option key={u} value={u}>
                        {u}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-slate-50 p-3 rounded-xl border border-slate-200">
                <div>
                  <label className="text-xs font-semibold text-slate-600">
                    Agama
                  </label>
                  <select
                    value={formKaryawan.Agama}
                    onChange={(e) =>
                      setFormKaryawan({ ...formKaryawan, Agama: e.target.value })
                    }
                    className="w-full border rounded-xl px-3 py-2 text-sm bg-white"
                  >
                    {AGAMA_LIST.map((a) => (
                      <option key={a} value={a}>
                        {a}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-600">
                    Status Pernikahan
                  </label>
                  <select
                    value={formKaryawan.Status_Pernikahan}
                    onChange={(e) => {
                      const newStatus = e.target.value;
                      setFormKaryawan({
                        ...formKaryawan,
                        Status_Pernikahan: newStatus,
                        Jumlah_Anak:
                          newStatus === "Belum Menikah"
                            ? 0
                            : formKaryawan.Jumlah_Anak,
                      });
                    }}
                    className="w-full border rounded-xl px-3 py-2 text-sm bg-white"
                  >
                    {STATUS_PERNIKAHAN_LIST.map((sp) => (
                      <option key={sp} value={sp}>
                        {sp}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label
                    className={`text-xs font-semibold ${
                      isBelumMenikah ? "text-slate-400" : "text-slate-600"
                    }`}
                  >
                    Jumlah Anak
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={20}
                    disabled={isBelumMenikah}
                    required={!isBelumMenikah}
                    value={isBelumMenikah ? 0 : formKaryawan.Jumlah_Anak}
                    onChange={(e) =>
                      setFormKaryawan({
                        ...formKaryawan,
                        Jumlah_Anak: Number(e.target.value),
                      })
                    }
                    className={`w-full border rounded-xl px-3 py-2 text-sm font-semibold transition ${
                      isBelumMenikah
                        ? "bg-slate-200/70 text-slate-400 border-slate-200 cursor-not-allowed"
                        : "bg-white text-slate-800 border-slate-300"
                    }`}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-600">NIK KTP</label>
                  <input
                    type="text"
                    required
                    value={formKaryawan.NIK_KTP}
                    onChange={(e) =>
                      setFormKaryawan({ ...formKaryawan, NIK_KTP: e.target.value })
                    }
                    className="w-full border rounded-xl px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-600">
                    No HP Darurat
                  </label>
                  <input
                    type="text"
                    required
                    value={formKaryawan.No_HP_Darurat}
                    onChange={(e) =>
                      setFormKaryawan({ ...formKaryawan, No_HP_Darurat: e.target.value })
                    }
                    className="w-full border rounded-xl px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-600">
                    Sertifikat (Food/KTA/dll)
                  </label>
                  <input
                    type="text"
                    placeholder="Opsional"
                    value={formKaryawan.Sertifikat_Khusus}
                    onChange={(e) =>
                      setFormKaryawan({
                        ...formKaryawan,
                        Sertifikat_Khusus: e.target.value,
                      })
                    }
                    className="w-full border rounded-xl px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-amber-50/70 p-3 rounded-xl border border-amber-200">
                <div>
                  <label className="text-xs font-semibold text-slate-700">
                    Saldo Cuti Tahunan
                  </label>
                  <input
                    type="number"
                    step="0.25"
                    required
                    value={formKaryawan.Sisa_Cuti_Tahunan}
                    onChange={(e) =>
                      setFormKaryawan({
                        ...formKaryawan,
                        Sisa_Cuti_Tahunan: Number(e.target.value),
                      })
                    }
                    className="w-full border rounded-xl px-3 py-2 text-sm bg-white font-bold"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-700">
                    Saldo DP Awal
                  </label>
                  <input
                    type="number"
                    required
                    value={formKaryawan.Sisa_DP}
                    onChange={(e) =>
                      setFormKaryawan({
                        ...formKaryawan,
                        Sisa_DP: Number(e.target.value),
                      })
                    }
                    className="w-full border rounded-xl px-3 py-2 text-sm bg-white font-bold"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-700">
                    PIN Login
                  </label>
                  <input
                    type="text"
                    required
                    value={formKaryawan.PIN_Login}
                    onChange={(e) =>
                      setFormKaryawan({ ...formKaryawan, PIN_Login: e.target.value })
                    }
                    className="w-full border rounded-xl px-3 py-2 text-sm bg-white"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-700">
                    Hak Akses & Hierarki
                  </label>
                  <select
                    value={formKaryawan.Role}
                    onChange={(e) =>
                      setFormKaryawan({ ...formKaryawan, Role: e.target.value })
                    }
                    className="w-full border rounded-xl px-3 py-2 text-sm bg-white font-semibold"
                  >
                    <option value="STAFF">STAFF (Approve HOD → HR)</option>
                    <option value="HOD">HOD / MANAGER (Approve GM → HR)</option>
                    <option value="GM">GENERAL MANAGER (Approve HOD)</option>
                    <option value="HR">HR / HR MANAGER (Approval Akhir)</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowKaryawanModal(false)}
                  className="px-4 py-2 rounded-xl border text-sm font-semibold"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-5 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-sm font-semibold"
                >
                  {loading ? "Menyimpan..." : "Simpan Data Karyawan"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==================== MODAL ADJUSTMENT SALDO DP / CUTI (KHUSUS ADMIN) ==================== */}
      {isAdmin && showSaldoModal && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4">
            <h3 className="font-bold text-lg text-slate-800">
              Update Saldo Cuti / DP — {formSaldo.Nama_Lengkap}
            </h3>
            <form onSubmit={handleAdjustSaldo} className="space-y-3">
              <div>
                <label className="text-xs font-semibold text-slate-600">
                  Jenis Saldo
                </label>
                <select
                  value={formSaldo.Jenis_Saldo}
                  onChange={(e) =>
                    setFormSaldo({ ...formSaldo, Jenis_Saldo: e.target.value })
                  }
                  className="w-full border rounded-xl px-3 py-2 text-sm"
                >
                  <option value="DP">Saldo DP (Day Off Payment — Berlaku 3 Bulan)</option>
                  <option value="CUTI">Cuti Tahunan</option>
                </select>
              </div>

              {formSaldo.Jenis_Saldo === "DP" && formSaldo.Jumlah > 0 && (
                <div className="bg-amber-50 p-3 rounded-xl border border-amber-200 space-y-2">
                  <div>
                    <label className="text-xs font-semibold text-slate-700">
                      Tanggal Masuk PH / Perolehan DP
                    </label>
                    <input
                      type="date"
                      required
                      value={formSaldo.Tanggal_Dapat}
                      onChange={(e) =>
                        setFormSaldo({ ...formSaldo, Tanggal_Dapat: e.target.value })
                      }
                      className="w-full border rounded-xl px-3 py-1.5 text-sm bg-white mt-1"
                    />
                  </div>
                  <p className="text-xs text-amber-800">
                    Otomatis hangus (expired) pada:{" "}
                    <strong>{getPreviewExpired(formSaldo.Tanggal_Dapat)}</strong>
                  </p>
                </div>
              )}

              <div>
                <label className="text-xs font-semibold text-slate-600">
                  Jumlah Hari (Gunakan minus `-` untuk mengurangi)
                </label>
                <input
                  type="number"
                  step="0.25"
                  required
                  value={formSaldo.Jumlah}
                  onChange={(e) =>
                    setFormSaldo({ ...formSaldo, Jumlah: Number(e.target.value) })
                  }
                  className="w-full border rounded-xl px-3 py-2 text-sm font-bold"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-600">
                  Keterangan (Contoh: Masuk Public Holiday Natal)
                </label>
                <input
                  type="text"
                  required
                  value={formSaldo.Keterangan}
                  onChange={(e) =>
                    setFormSaldo({ ...formSaldo, Keterangan: e.target.value })
                  }
                  className="w-full border rounded-xl px-3 py-2 text-sm"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowSaldoModal(false)}
                  className="px-4 py-2 rounded-xl border text-sm font-semibold"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-5 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold"
                >
                  {loading ? "Memproses..." : "Update Saldo"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
