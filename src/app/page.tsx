"use client";

import React, { useState, useEffect } from "react";
import {
  Users,
  CalendarDays,
  CheckCircle2,
  XCircle,
  Clock,
  Plus,
  Edit3,
  Trash2,
  LogOut,
  Building2,
  ShieldCheck,
  Search,
  RefreshCw,
  Camera,
  UserCheck,
  History,
  Sparkles,
  FilePlus2,
  CalendarPlus,
  AlertTriangle,
  MapPin,
  FileSpreadsheet,
  Copy,
  Check,
} from "lucide-react";

const SCRIPT_URL =
  "https://script.google.com/macros/s/AKfycby3pL4ecnZMa64gR4S_kXO6TnzKKSPRQSrHIYRx5Vsran2H7L_Yl9BeedlnOsq5S1ORVg/exec";

const DEPARTEMEN_HOTEL = [
  "Executive Office",
  "Front Office",
  "Admin & General",
  "Housekeeping",
  "F&B Service",
  "F&B Product",
  "Engineering",
  "Information Technology",
  "Sales & Marketing",
  "Accounting",
  "Human Resource",
  "Security",
];

const STATUS_KERJA_OPTIONS = [
  "PKWTT (Tetap)",
  "PKWT (Kontrak)",
  "Daily Worker (DW)",
  "Casual / On-Call",
  "Trainee / Magang",
];

interface Karyawan {
  ID_Karyawan: string;
  NIK_KTP: string;
  Nama_Lengkap: string;
  Departemen: string;
  Jabatan: string;
  Status_Karyawan: string;
  Tanggal_Join: string;
  Email: string;
  No_HP_Staff: string;
  No_HP_Darurat: string;
  Ukuran_Seragam: string;
  Sertifikat_Khusus: string;
  PIN_Login: string;
  Role: string;
  Sisa_Cuti_Tahunan: number;
  Sisa_DP: number;
  Link_Foto: string;
  Agama: string;
  Status_Pernikahan: string;
  Jumlah_Anak: number;
  Alamat_Domisili?: string;
  Tanggal_Lahir?: string;
  Jenis_Kelamin?: string;
  No_BPJS_Kesehatan?: string;
  No_BPJS_Ketenagakerjaan?: string;
  Tanggal_Akhir_Kontrak?: string;
  Expired_Sertifikat?: string;
  Status_Aktif?: string;
  Tanggal_Resign?: string;
}

interface PengajuanCuti {
  ID_Pengajuan: string;
  ID_Karyawan: string;
  Nama: string;
  Departemen: string;
  Jenis_Cuti: string;
  Tanggal_Mulai: string;
  Tanggal_Selesai: string;
  Jumlah_Hari: number;
  PIC_Pengganti: string;
  Alasan: string;
  Status: string;
  Catatan_HR: string;
  Tanggal_Pengajuan: string;
  Approval_Tahap_1?: string;
  Catatan_Tahap_1?: string;
}

interface LogSaldo {
  Tanggal: string;
  ID_Karyawan: string;
  Nama: string;
  Tipe_Transaksi: string;
  Jumlah: number;
  Keterangan_HR: string;
}

interface DPBatch {
  ID_DP: string;
  ID_Karyawan: string;
  Nama: string;
  Tanggal_Dapat: string;
  Tanggal_Expired: string;
  Jumlah_Awal: number;
  Sisa_Aktif: number;
  Status_DP: string;
}

function getMasaKerjaDetail(tglJoin: string) {
  if (!tglJoin) return "-";
  const start = new Date(tglJoin);
  const now = new Date();
  if (isNaN(start.getTime())) return "-";

  let years = now.getFullYear() - start.getFullYear();
  let months = now.getMonth() - start.getMonth();
  let days = now.getDate() - start.getDate();

  if (days < 0) {
    months--;
    const prevMonth = new Date(now.getFullYear(), now.getMonth(), 0);
    days += prevMonth.getDate();
  }
  if (months < 0) {
    years--;
    months += 12;
  }

  const parts: string[] = [];
  if (years > 0) parts.push(`${years} Tahun`);
  if (months > 0) parts.push(`${months} Bulan`);
  if (days > 0 || parts.length === 0) parts.push(`${days} Hari`);
  return parts.join(" ");
}

function formatDateID(dateStr?: string) {
  if (!dateStr) return "-";
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return String(dateStr);
  return d.toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function getDaysUntil(targetDateStr?: string): number | null {
  if (!targetDateStr) return null;
  const target = new Date(targetDateStr);
  if (isNaN(target.getTime())) return null;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  target.setHours(0, 0, 0, 0);
  return Math.round((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
}

function getTodayStr() {
  return new Date().toISOString().split("T")[0];
}

function getMinBackdateStr() {
  const d = new Date();
  d.setDate(d.getDate() - 10);
  return d.toISOString().split("T")[0];
}

function getDirectDriveImageUrl(url?: string) {
  if (!url) return "";
  const cleanUrl = String(url).trim();
  if (cleanUrl.startsWith("data:image")) return cleanUrl;

  const matchD = cleanUrl.match(/\/d\/([a-zA-Z0-9_-]+)/);
  if (matchD && matchD[1]) {
    return `https://lh3.googleusercontent.com/d/${matchD[1]}`;
  }

  const matchId = cleanUrl.match(/[?&]id=([a-zA-Z0-9_-]+)/);
  if (matchId && matchId[1]) {
    return `https://lh3.googleusercontent.com/d/${matchId[1]}`;
  }

  return cleanUrl;
}

function getInitials(name?: string) {
  if (!name) return "ST";
  const parts = String(name).trim().split(" ");
  if (parts.length === 1) return parts[0].substring(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function getRoleBadgeLabel(role?: string) {
  const r = String(role || "STAFF").toUpperCase();
  if (r === "HR") return "HR / HR MANAGER";
  if (r === "GM") return "GENERAL MANAGER";
  if (r === "HOD") return "HOD / MANAGER";
  return "STAFF";
}

function renderStatusBadge(status: string) {
  switch (status) {
    case "Approved":
      return (
        <span className="inline-flex items-center gap-1 bg-emerald-100 text-emerald-700 px-2.5 py-1 rounded-full text-xs font-bold">
          <CheckCircle2 className="w-3.5 h-3.5" /> Approved Final
        </span>
      );
    case "Rejected":
      return (
        <span className="inline-flex items-center gap-1 bg-rose-100 text-rose-700 px-2.5 py-1 rounded-full text-xs font-bold">
          <XCircle className="w-3.5 h-3.5" /> Rejected
        </span>
      );
    case "Pending HR":
      return (
        <span className="inline-flex items-center gap-1 bg-blue-100 text-blue-700 px-2.5 py-1 rounded-full text-xs font-bold">
          <ShieldCheck className="w-3.5 h-3.5" /> Menunggu Approval Final HR
        </span>
      );
    case "Pending GM":
      return (
        <span className="inline-flex items-center gap-1 bg-purple-100 text-purple-700 px-2.5 py-1 rounded-full text-xs font-bold">
          <Clock className="w-3.5 h-3.5" /> Menunggu Approval GM
        </span>
      );
    case "Pending HOD":
    default:
      return (
        <span className="inline-flex items-center gap-1 bg-amber-100 text-amber-700 px-2.5 py-1 rounded-full text-xs font-bold">
          <Clock className="w-3.5 h-3.5" /> Menunggu Approval HOD
        </span>
      );
  }
}

export default function HotelHRISPage() {
  const [user, setUser] = useState<Karyawan | null>(null);
  const [loginId, setLoginId] = useState("");
  const [loginPin, setLoginPin] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [copiedUrl, setCopiedUrl] = useState(false);

  const [karyawanList, setKaryawanList] = useState<Karyawan[]>([]);
  const [rekanDept, setRekanDept] = useState<Partial<Karyawan>[]>([]);
  const [pengajuanList, setPengajuanList] = useState<PengajuanCuti[]>([]);
  const [teamApprovalList, setTeamApprovalList] = useState<PengajuanCuti[]>([]);
  const [logList, setLogList] = useState<LogSaldo[]>([]);
  const [dpDetails, setDpDetails] = useState<DPBatch[]>([]);

  const [activeTab, setActiveTab] = useState<string>("karyawan");
  const [filterDept, setFilterDept] = useState("Semua");
  const [filterStatusAktif, setFilterStatusAktif] = useState("Aktif");
  const [searchQuery, setSearchQuery] = useState("");

  const [showKaryawanModal, setShowKaryawanModal] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [fotoPreview, setFotoPreview] = useState<string>("");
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
    PIN_Login: "",
    Role: "STAFF",
    Sisa_Cuti_Tahunan: 0,
    Sisa_DP: 0,
    Link_Foto: "",
    fotoBase64: "",
    Agama: "Islam",
    Status_Pernikahan: "Belum Menikah",
    Jumlah_Anak: 0,
    Alamat_Domisili: "",
    Tanggal_Lahir: "",
    Jenis_Kelamin: "Laki-laki",
    No_BPJS_Kesehatan: "",
    No_BPJS_Ketenagakerjaan: "",
    Tanggal_Akhir_Kontrak: "",
    Expired_Sertifikat: "",
    Status_Aktif: "Aktif",
    Tanggal_Resign: "",
  });

  const [showAdjustModal, setShowAdjustModal] = useState(false);
  const [adjustTarget, setAdjustTarget] = useState<Karyawan | null>(null);
  const [adjustForm, setAdjustForm] = useState({
    Jenis_Saldo: "DP",
    Jumlah: 1,
    Tanggal_Dapat: getTodayStr(),
    Keterangan: "",
  });

  const [formCuti, setFormCuti] = useState({
    Jenis_Cuti: "Cuti Tahunan",
    Tanggal_Mulai: "",
    Tanggal_Selesai: "",
    Jumlah_Hari: 1,
    PIC_Pengganti: "",
    Alasan: "",
  });

  const userRole = String(user?.Role || "STAFF").toUpperCase();
  const isHR = userRole === "HR";
  const isHODorGM = userRole === "HOD" || userRole === "GM";

  const handleCopyScriptUrl = async () => {
    const cleanUrl = SCRIPT_URL.trim();
    if (!cleanUrl) return;
    await navigator.clipboard.writeText(cleanUrl);
    setCopiedUrl(true);
    setTimeout(() => setCopiedUrl(false), 2000);
  };

  const callGAS = async (payload: Record<string, unknown>) => {
    const cleanUrl = SCRIPT_URL.trim();
    if (!cleanUrl || !cleanUrl.startsWith("https://script.google.com/")) {
      throw new Error(
        "URL Web App Google Apps Script belum terpasang dengan benar."
      );
    }

    const encodedPayload = encodeURIComponent(JSON.stringify(payload));
    const targetUrl = `${cleanUrl}?payload=${encodedPayload}`;

    const res = await fetch(targetUrl, {
      method: "GET",
      redirect: "follow",
    });

    const text = await res.text();
    try {
      return JSON.parse(text);
    } catch {
      throw new Error(
        "Server mengembalikan format tidak valid. Pastikan akses Web App Apps Script diatur ke 'Anyone' dan sudah di-Deploy versi terbaru."
      );
    }
  };

  useEffect(() => {
    if (formCuti.Tanggal_Mulai && formCuti.Tanggal_Selesai) {
      const start = new Date(formCuti.Tanggal_Mulai);
      const end = new Date(formCuti.Tanggal_Selesai);
      if (!isNaN(start.getTime()) && !isNaN(end.getTime()) && end >= start) {
        const diffTime = Math.abs(end.getTime() - start.getTime());
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
        setFormCuti((prev) => ({ ...prev, Jumlah_Hari: diffDays }));
      }
    }
  }, [formCuti.Tanggal_Mulai, formCuti.Tanggal_Selesai]);

  const fetchDashboard = async (empId: string, role: string) => {
    setLoading(true);
    try {
      const json = await callGAS({
        action: "getDashboardData",
        id_karyawan: empId,
        role: role,
      });
      if (json.success) {
        setUser(json.currentUser);
        if (String(json.currentUser.Role).toUpperCase() === "HR") {
          setKaryawanList(json.karyawan || []);
          setPengajuanList(json.pengajuan || []);
          setLogList(json.logs || []);
          setDpDetails(json.dpDetails || []);
          // Siapkan daftar rekan satu departemen untuk PIC pengganti HR
          const rekanHR = (json.karyawan || []).filter(
            (k: Karyawan) =>
              k.Departemen === json.currentUser.Departemen &&
              String(k.ID_Karyawan).trim() !== String(empId).trim() &&
              String(k.Status_Aktif || "Aktif") !== "Resign"
          );
          setRekanDept(rekanHR);
        } else {
          setRekanDept(json.rekanDepartemen || []);
          setPengajuanList(json.pengajuan || []);
          setTeamApprovalList(json.teamApproval || []);
          setLogList(json.logs || []);
          setDpDetails(json.dpDetails || []);
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setLoading(true);
    try {
      const json = await callGAS({
        action: "login",
        id_karyawan: loginId,
        pin: loginPin,
      });
      if (json.success) {
        const r = String(json.user.Role || "STAFF").toUpperCase();
        setUser(json.user);
        if (r === "HR") {
          setActiveTab("karyawan");
        } else if (r === "HOD" || r === "GM") {
          setActiveTab("team_approval");
        } else {
          setActiveTab("pengajuan");
        }
        await fetchDashboard(json.user.ID_Karyawan, json.user.Role);
      } else {
        setErrorMsg(json.message || "Gagal masuk sistem");
      }
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : "Koneksi ke server Google Sheets gagal.";
      setErrorMsg(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleFotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64 = reader.result as string;
      setFotoPreview(base64);
      setFormKaryawan((prev) => ({ ...prev, fotoBase64: base64 }));
    };
    reader.readAsDataURL(file);
  };

  const handleSaveKaryawan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setLoading(true);
    try {
      const cleanUrl = SCRIPT_URL.trim();
      const payload = {
        action: "saveKaryawan",
        requester_id: user.ID_Karyawan,
        data: { ...formKaryawan, isEdit: isEditMode },
      };

      await fetch(cleanUrl, {
        method: "POST",
        mode: "no-cors",
        body: JSON.stringify(payload),
      });

      await new Promise((resolve) => setTimeout(resolve, 1800));
      alert("Data karyawan berhasil disimpan!");
      setShowKaryawanModal(false);
      await fetchDashboard(user.ID_Karyawan, user.Role);
    } catch (err) {
      alert(
        err instanceof Error ? err.message : "Gagal menyimpan data karyawan."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteKaryawan = async (emp: Karyawan) => {
    if (!user) return;
    if (
      !confirm(
        `Hapus permanen data ${emp.Nama_Lengkap} (${emp.ID_Karyawan})?\n\nTip Audit: Jika karyawan resign, disarankan ubah Status Keaktifan menjadi 'Resign' melalui tombol Edit agar histori cuti tetap tersimpan.`
      )
    )
      return;
    setLoading(true);
    try {
      const json = await callGAS({
        action: "deleteKaryawan",
        requester_id: user.ID_Karyawan,
        id_karyawan: emp.ID_Karyawan,
      });
      alert(json.message);
      if (json.success) fetchDashboard(user.ID_Karyawan, user.Role);
    } catch (err) {
      alert(err instanceof Error ? err.message : "Gagal menghapus data.");
    } finally {
      setLoading(false);
    }
  };

  const handleRunAccrual = async () => {
    if (!user) return;
    if (
      !confirm(
        "Jalankan penambahan hak cuti bulanan (+1.25 hari) untuk seluruh karyawan Tetap (PKWTT) & Kontrak (PKWT) yang berstatus Aktif?"
      )
    )
      return;
    setLoading(true);
    try {
      const json = await callGAS({
        action: "runAccrual",
        requester_id: user.ID_Karyawan,
      });
      alert(json.message);
      if (json.success) fetchDashboard(user.ID_Karyawan, user.Role);
    } catch (err) {
      alert(err instanceof Error ? err.message : "Gagal menjalankan accrual.");
    } finally {
      setLoading(false);
    }
  };

  const handleExportAuditCSV = () => {
    const headers = [
      "ID_Karyawan",
      "Nama_Lengkap",
      "NIK_KTP",
      "Jenis_Kelamin",
      "Tanggal_Lahir",
      "Agama",
      "Status_Pernikahan",
      "Jumlah_Anak",
      "Departemen",
      "Jabatan",
      "Status_Kerja",
      "Tanggal_Join",
      "Tanggal_Akhir_Kontrak",
      "Status_Aktif",
      "Tanggal_Resign",
      "No_BPJS_Kesehatan",
      "No_BPJS_Ketenagakerjaan",
      "Sertifikat_Khusus",
      "Expired_Sertifikat",
      "Alamat_Domisili",
      "Email",
      "No_HP_Staff",
      "No_HP_Darurat",
      "Ukuran_Seragam",
      "Sisa_Cuti_Tahunan",
      "Sisa_DP",
    ];

    const escapeCSV = (val: unknown) => {
      const str = String(val ?? "-").replace(/"/g, '""');
      return `"${str}"`;
    };

    const rows = karyawanList.map((k) => [
      k.ID_Karyawan,
      k.Nama_Lengkap,
      k.NIK_KTP,
      k.Jenis_Kelamin || "-",
      k.Tanggal_Lahir || "-",
      k.Agama || "-",
      k.Status_Pernikahan || "-",
      k.Jumlah_Anak ?? 0,
      k.Departemen,
      k.Jabatan,
      k.Status_Karyawan,
      k.Tanggal_Join,
      k.Tanggal_Akhir_Kontrak || "-",
      k.Status_Aktif || "Aktif",
      k.Tanggal_Resign || "-",
      k.No_BPJS_Kesehatan || "-",
      k.No_BPJS_Ketenagakerjaan || "-",
      k.Sertifikat_Khusus || "-",
      k.Expired_Sertifikat || "-",
      k.Alamat_Domisili || "-",
      k.Email || "-",
      k.No_HP_Staff || "-",
      k.No_HP_Darurat || "-",
      k.Ukuran_Seragam || "-",
      k.Sisa_Cuti_Tahunan ?? 0,
      k.Sisa_DP ?? 0,
    ]);

    const csvContent =
      "\uFEFF" +
      [
        headers.map(escapeCSV).join(","),
        ...rows.map((r) => r.map(escapeCSV).join(",")),
      ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `Laporan_Audit_HR_Aston_Tanjungpinang_${getTodayStr()}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleAjukanCuti = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    if (
      formCuti.Jenis_Cuti === "Day Off Payment (DP)" &&
      Number(user.Sisa_DP || 0) <= 0
    ) {
      alert("Saldo DP Anda 0 hari sehingga tidak dapat mengajukan cuti DP.");
      return;
    }

    setLoading(true);
    try {
      const json = await callGAS({
        action: "ajukanCuti",
        data: {
          ID_Karyawan: user.ID_Karyawan,
          ...formCuti,
        },
      });
      alert(json.message);
      if (json.success) {
        setFormCuti({
          Jenis_Cuti: "Cuti Tahunan",
          Tanggal_Mulai: "",
          Tanggal_Selesai: "",
          Jumlah_Hari: 1,
          PIC_Pengganti: "",
          Alasan: "",
        });
        fetchDashboard(user.ID_Karyawan, user.Role);
      }
    } catch (err) {
      alert(err instanceof Error ? err.message : "Gagal mengirim pengajuan.");
    } finally {
      setLoading(false);
    }
  };

  const handleProsesCuti = async (
    idPengajuan: string,
    decision: "Approved" | "Rejected",
    stageLabel: string
  ) => {
    if (!user) return;
    const catatan = prompt(
      `Masukkan catatan ${stageLabel} untuk keputusan [${decision}] (opsional):`,
      decision === "Approved" ? "Disetujui sesuai jadwal operasional" : "Ditolak"
    );
    if (catatan === null) return;

    setLoading(true);
    try {
      const json = await callGAS({
        action: "prosesCuti",
        requester_id: user.ID_Karyawan,
        id_pengajuan: idPengajuan,
        status: decision,
        catatan_hr: catatan,
      });
      alert(json.message);
      if (json.success) fetchDashboard(user.ID_Karyawan, user.Role);
    } catch (err) {
      alert(err instanceof Error ? err.message : "Gagal memproses persetujuan.");
    } finally {
      setLoading(false);
    }
  };

  const handleAdjustSaldo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !adjustTarget) return;
    setLoading(true);
    try {
      const json = await callGAS({
        action: "adjustSaldo",
        requester_id: user.ID_Karyawan,
        data: {
          ID_Karyawan: adjustTarget.ID_Karyawan,
          ...adjustForm,
        },
      });
      alert(json.message);
      if (json.success) {
        setShowAdjustModal(false);
        fetchDashboard(user.ID_Karyawan, user.Role);
      }
    } catch (err) {
      alert(err instanceof Error ? err.message : "Gagal menyesuaikan saldo.");
    } finally {
      setLoading(false);
    }
  };

  // =========================================================================
  // HALAMAN LOGIN
  // =========================================================================
  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-amber-950 flex items-center justify-center p-4">
        <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full overflow-hidden border border-slate-100">
          <div className="bg-slate-900 p-8 text-center">
            <div className="w-16 h-16 bg-amber-500/20 border border-amber-400/40 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Building2 className="w-8 h-8 text-amber-400" />
            </div>
            <h1 className="text-2xl font-bold text-white tracking-tight">
              ASTON TANJUNGPINANG
            </h1>
            <p className="text-amber-300/90 text-xs uppercase tracking-widest mt-1 font-semibold">
              HRIS & Leave Management Portal
            </p>
          </div>

          <form onSubmit={handleLogin} className="p-8 space-y-5">
            {errorMsg && (
              <div className="bg-rose-50 border border-rose-200 text-rose-700 px-4 py-3 rounded-xl text-xs font-medium leading-relaxed">
                {errorMsg}
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-slate-600 uppercase mb-1.5">
                ID Karyawan
              </label>
              <input
                type="text"
                required
                placeholder="Contoh: 00075 atau HTL-001"
                value={loginId}
                onChange={(e) => setLoginId(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-slate-300 focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none text-slate-800 font-semibold"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 uppercase mb-1.5">
                PIN Akses (6 Digit)
              </label>
              <input
                type="password"
                required
                placeholder="••••••"
                value={loginPin}
                onChange={(e) => setLoginPin(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-slate-300 focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none text-slate-800 tracking-widest font-bold"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-amber-600 hover:bg-amber-700 text-white font-bold py-3.5 rounded-xl shadow-lg shadow-amber-600/30 transition flex items-center justify-center gap-2"
            >
              {loading ? (
                <RefreshCw className="w-5 h-5 animate-spin" />
              ) : (
                <ShieldCheck className="w-5 h-5" />
              )}
              {loading ? "Memverifikasi..." : "Masuk ke Portal HRIS"}
            </button>
          </form>
        </div>
      </div>
    );
  }

  // =========================================================================
  // FILTER DATA & ALERT AUDIT
  // =========================================================================
  const filteredKaryawan = karyawanList.filter((k) => {
    const matchDept = filterDept === "Semua" || k.Departemen === filterDept;
    const empStatusAktif = String(k.Status_Aktif || "Aktif");
    const matchStatus =
      filterStatusAktif === "Semua" || empStatusAktif === filterStatusAktif;
    const q = searchQuery.toLowerCase();
    const matchQuery =
      String(k.Nama_Lengkap).toLowerCase().includes(q) ||
      String(k.ID_Karyawan).toLowerCase().includes(q) ||
      String(k.Jabatan).toLowerCase().includes(q) ||
      String(k.NIK_KTP || "").toLowerCase().includes(q);
    return matchDept && matchStatus && matchQuery;
  });

  const expiryAlerts = karyawanList.filter((k) => {
    if (String(k.Status_Aktif || "Aktif") === "Resign") return false;
    const dKontrak = getDaysUntil(k.Tanggal_Akhir_Kontrak);
    const dCert = getDaysUntil(k.Expired_Sertifikat);
    return (
      (dKontrak !== null && dKontrak <= 30) || (dCert !== null && dCert <= 30)
    );
  });

  const pendingHRCount = pengajuanList.filter(
    (p) => p.Status === "Pending HR"
  ).length;
  const pendingTeamCount = teamApprovalList.filter(
    (p) => p.Status === "Pending HOD" || p.Status === "Pending GM"
  ).length;

  // Pengajuan pribadi milik user yang sedang login (termasuk akun HR)
  const myPersonalPengajuan = pengajuanList.filter(
    (p) => String(p.ID_Karyawan).trim() === String(user.ID_Karyawan).trim()
  );

  const isEligibleDP =
    String(user.Status_Karyawan || "").toUpperCase().includes("PKWTT") ||
    String(user.Status_Karyawan || "").toUpperCase().includes("PKWT") ||
    String(user.Status_Karyawan || "").toUpperCase().includes("TETAP") ||
    String(user.Status_Karyawan || "").toUpperCase().includes("KONTRAK");

  const statusNextApprover =
    userRole === "HOD" || userRole === "HR"
      ? "General Manager (GM) → HR"
      : userRole === "GM"
      ? "HR / HR Manager"
      : "HOD Departemen → HR";

  return (
    <div className="min-h-screen bg-slate-100 text-slate-800 pb-12">
      {/* TOP NAVBAR */}
      <header className="bg-slate-900 text-white sticky top-0 z-30 shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3.5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-amber-500 rounded-xl flex items-center justify-center text-slate-950 font-bold shadow">
              <Building2 className="w-6 h-6" />
            </div>
            <div>
              <h1 className="font-bold text-base sm:text-lg leading-tight">
                HOTEL HRIS PORTAL
              </h1>
              <p className="text-xs text-amber-400 font-medium flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5" />
                {isHR
                  ? `${user.Nama_Lengkap} (HR Administrator)`
                  : `${user.Nama_Lengkap} (${getRoleBadgeLabel(user.Role)})`}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            {isHR && SCRIPT_URL && (
              <button
                onClick={handleCopyScriptUrl}
                className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-amber-300 px-3 py-2 rounded-xl text-xs font-bold transition"
                title="Salin Alamat Web App Google Apps Script"
              >
                {copiedUrl ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" /> Tersalin
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" /> Copy URL Server
                  </>
                )}
              </button>
            )}
            <button
              onClick={() => fetchDashboard(user.ID_Karyawan, user.Role)}
              className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 transition"
              title="Refresh Data"
            >
              <RefreshCw
                className={`w-4 h-4 ${loading ? "animate-spin" : ""}`}
              />
            </button>
            <button
              onClick={() => setUser(null)}
              className="flex items-center gap-1.5 bg-slate-800 hover:bg-rose-600 text-white px-3.5 py-2 rounded-xl text-xs font-bold transition"
            >
              <LogOut className="w-4 h-4" /> Keluar
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 mt-6 space-y-6">
        {/* RINGKASAN METRIK ATAS */}
        {isHR ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200/80">
              <p className="text-xs font-bold text-slate-400 uppercase">
                Karyawan Aktif Hotel
              </p>
              <p className="text-2xl font-black text-slate-800 mt-1">
                {
                  karyawanList.filter(
                    (k) => String(k.Status_Aktif || "Aktif") !== "Resign"
                  ).length
                }
                <span className="text-xs font-normal text-slate-400 ml-1.5">
                  ({karyawanList.filter((k) => k.Status_Aktif === "Resign").length}{" "}
                  Resign)
                </span>
              </p>
            </div>

            <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200/80">
              <p className="text-xs font-bold text-slate-400 uppercase">
                Siap Approval Final HR
              </p>
              <p className="text-2xl font-black text-blue-600 mt-1">
                {pendingHRCount}
              </p>
            </div>

            <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200/80">
              <p className="text-xs font-bold text-slate-400 uppercase">
                Alert Kontrak / Sertifikat
              </p>
              <p
                className={`text-2xl font-black mt-1 ${
                  expiryAlerts.length > 0 ? "text-rose-600" : "text-emerald-600"
                }`}
              >
                {expiryAlerts.length} Staf
              </p>
            </div>

            <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200/80">
              <p className="text-xs font-bold text-slate-400 uppercase">
                Saldo Cuti & DP Saya (HR)
              </p>
              <p className="text-xl font-black text-amber-600 mt-1">
                {user.Sisa_Cuti_Tahunan ?? 0} Cuti • {user.Sisa_DP ?? 0} DP
              </p>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-stretch">
            <div className="md:col-span-6 bg-white p-5 rounded-2xl shadow-sm border border-slate-200/80 flex items-center gap-5">
              {user.Link_Foto ? (
                <img
                  src={getDirectDriveImageUrl(user.Link_Foto)}
                  alt={user.Nama_Lengkap}
                  className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl object-cover object-top border-2 border-amber-400/60 shadow-sm shrink-0"
                />
              ) : (
                <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl bg-slate-900 text-amber-400 font-bold text-2xl flex items-center justify-center shrink-0">
                  {getInitials(user.Nama_Lengkap)}
                </div>
              )}
              <div className="min-w-0">
                <span className="inline-block text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-md bg-amber-100 text-amber-800">
                  {getRoleBadgeLabel(user.Role)}
                </span>
                <h2 className="font-bold text-xl text-slate-900 mt-1 truncate">
                  {user.Nama_Lengkap}
                </h2>
                <p className="text-xs font-medium text-slate-500 mt-0.5">
                  {user.Departemen} • {user.Jabatan}
                </p>
                <p className="text-xs text-amber-700 font-semibold mt-1.5 bg-amber-50/80 inline-block px-2.5 py-1 rounded-lg border border-amber-200/60">
                  Masa Kerja: {getMasaKerjaDetail(user.Tanggal_Join)}
                </p>
              </div>
            </div>

            <div className="md:col-span-3 bg-white p-4 rounded-2xl shadow-sm border border-slate-200/80 flex flex-col justify-center">
              <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wide">
                Sisa Cuti Tahunan
              </p>
              <div className="flex items-baseline gap-1.5 mt-1">
                <span className="text-2xl font-black text-emerald-600">
                  {user.Sisa_Cuti_Tahunan ?? 0}
                </span>
                <span className="text-xs font-semibold text-slate-500">
                  Hari
                </span>
              </div>
              <p className="text-[11px] text-slate-400 mt-1 truncate">
                Status: {user.Status_Karyawan}
              </p>
            </div>

            <div className="md:col-span-3 bg-white p-4 rounded-2xl shadow-sm border border-slate-200/80 flex flex-col justify-center">
              <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wide">
                Sisa Saldo DP
              </p>
              <div className="flex items-baseline gap-1.5 mt-1">
                <span className="text-2xl font-black text-amber-600">
                  {user.Sisa_DP ?? 0}
                </span>
                <span className="text-xs font-semibold text-slate-500">
                  Hari
                </span>
              </div>
              <p className="text-[11px] text-slate-400 mt-1 leading-snug">
                Berlaku 3 bln sejak tgl masuk libur
              </p>
            </div>
          </div>
        )}

        {/* NAVIGATION TABS */}
        {isHR ? (
          <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
            <button
              onClick={() => setActiveTab("karyawan")}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 transition ${
                activeTab === "karyawan"
                  ? "bg-slate-900 text-white shadow"
                  : "bg-white text-slate-600 hover:bg-slate-50"
              }`}
            >
              <Users className="w-4 h-4" /> Database Karyawan
            </button>

            <button
              onClick={() => setActiveTab("approval")}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 transition ${
                activeTab === "approval"
                  ? "bg-slate-900 text-white shadow"
                  : "bg-white text-slate-600 hover:bg-slate-50"
              }`}
            >
              <UserCheck className="w-4 h-4" /> Approval Final HR & Monitoring
              {pendingHRCount > 0 && (
                <span className="bg-blue-600 text-white px-2 py-0.5 rounded-full text-[10px]">
                  {pendingHRCount}
                </span>
              )}
            </button>

            <button
              onClick={() => setActiveTab("audit_alerts")}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 transition ${
                activeTab === "audit_alerts"
                  ? "bg-slate-900 text-white shadow"
                  : "bg-white text-slate-600 hover:bg-slate-50"
              }`}
            >
              <AlertTriangle className="w-4 h-4 text-rose-500" /> Audit Kontrak
              & Sertifikat
              {expiryAlerts.length > 0 && (
                <span className="bg-rose-600 text-white px-2 py-0.5 rounded-full text-[10px]">
                  {expiryAlerts.length}
                </span>
              )}
            </button>

            <button
              onClick={() => setActiveTab("dp_monitor")}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 transition ${
                activeTab === "dp_monitor"
                  ? "bg-slate-900 text-white shadow"
                  : "bg-white text-slate-600 hover:bg-slate-50"
              }`}
            >
              <Sparkles className="w-4 h-4" /> Monitoring Expired DP (3 Bln)
            </button>

            <button
              onClick={() => setActiveTab("logs")}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 transition ${
                activeTab === "logs"
                  ? "bg-slate-900 text-white shadow"
                  : "bg-white text-slate-600 hover:bg-slate-50"
              }`}
            >
              <History className="w-4 h-4" /> Log Mutasi Cuti/DP
            </button>

            <button
              onClick={() => setActiveTab("pengajuan")}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 transition ${
                activeTab === "pengajuan"
                  ? "bg-amber-600 text-white shadow"
                  : "bg-amber-50 text-amber-800 border border-amber-200 hover:bg-amber-100"
              }`}
            >
              <FilePlus2 className="w-4 h-4" /> Ajukan Cuti / DP Saya
            </button>
          </div>
        ) : (
          <div className="flex flex-wrap justify-center gap-2 border-b border-slate-200 pb-3">
            {isHODorGM && (
              <button
                onClick={() => setActiveTab("team_approval")}
                className={`px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 transition ${
                  activeTab === "team_approval"
                    ? "bg-slate-900 text-white shadow"
                    : "bg-white text-slate-600 hover:bg-slate-50"
                }`}
              >
                <UserCheck className="w-4 h-4" />
                {userRole === "GM"
                  ? "Approval Cuti HOD / HR"
                  : `Approval Tim (${user.Departemen})`}
                {pendingTeamCount > 0 && (
                  <span className="bg-amber-500 text-slate-950 px-2 py-0.5 rounded-full text-[10px] font-black">
                    {pendingTeamCount}
                  </span>
                )}
              </button>
            )}

            <button
              onClick={() => setActiveTab("pengajuan")}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 transition ${
                activeTab === "pengajuan"
                  ? "bg-slate-900 text-white shadow"
                  : "bg-white text-slate-600 hover:bg-slate-50"
              }`}
            >
              <FilePlus2 className="w-4 h-4" /> Ajukan Cuti / DP
            </button>

            <button
              onClick={() => setActiveTab("riwayat")}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 transition ${
                activeTab === "riwayat"
                  ? "bg-slate-900 text-white shadow"
                  : "bg-white text-slate-600 hover:bg-slate-50"
              }`}
            >
              <CalendarDays className="w-4 h-4" /> Riwayat Pengajuan Saya
            </button>

            <button
              onClick={() => setActiveTab("dp_saya")}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 transition ${
                activeTab === "dp_saya"
                  ? "bg-slate-900 text-white shadow"
                  : "bg-white text-slate-600 hover:bg-slate-50"
              }`}
            >
              <History className="w-4 h-4" /> Rincian Saldo DP & Mutasi
            </button>
          </div>
        )}

        {/* ================================================================= */}
        {/* KONTEN TAB HR 1: DATABASE KARYAWAN                                */}
        {/* ================================================================= */}
        {isHR && activeTab === "karyawan" && (
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="p-5 border-b border-slate-200 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-2.5">
                <div className="relative">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                  <input
                    type="text"
                    placeholder="Cari nama, ID, NIK, jabatan..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-9 pr-4 py-2 rounded-xl border border-slate-300 text-xs font-medium w-56"
                  />
                </div>
                <select
                  value={filterDept}
                  onChange={(e) => setFilterDept(e.target.value)}
                  className="px-3 py-2 rounded-xl border border-slate-300 text-xs font-semibold"
                >
                  <option value="Semua">Semua Departemen</option>
                  {DEPARTEMEN_HOTEL.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
                <select
                  value={filterStatusAktif}
                  onChange={(e) => setFilterStatusAktif(e.target.value)}
                  className="px-3 py-2 rounded-xl border border-slate-300 text-xs font-semibold"
                >
                  <option value="Aktif">Status: Aktif</option>
                  <option value="Resign">Status: Resign</option>
                  <option value="Semua">Semua Status</option>
                </select>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={handleExportAuditCSV}
                  className="bg-slate-800 hover:bg-slate-900 text-white px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition"
                  title="Unduh Rekap Database Karyawan untuk Audit"
                >
                  <FileSpreadsheet className="w-4 h-4 text-emerald-400" /> Export
                  Audit CSV
                </button>
                <button
                  onClick={handleRunAccrual}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition"
                >
                  <CalendarPlus className="w-4 h-4" /> +1.25 Cuti Bulanan (Tgl
                  10)
                </button>
                <button
                  onClick={() => {
                    setIsEditMode(false);
                    setFotoPreview("");
                    setFormKaryawan({
                      ID_Karyawan: "",
                      NIK_KTP: "",
                      Nama_Lengkap: "",
                      Departemen: "Front Office",
                      Jabatan: "",
                      Status_Karyawan: "PKWT (Kontrak)",
                      Tanggal_Join: getTodayStr(),
                      Email: "",
                      No_HP_Staff: "",
                      No_HP_Darurat: "",
                      Ukuran_Seragam: "L",
                      Sertifikat_Khusus: "",
                      PIN_Login: "123456",
                      Role: "STAFF",
                      Sisa_Cuti_Tahunan: 0,
                      Sisa_DP: 0,
                      Link_Foto: "",
                      fotoBase64: "",
                      Agama: "Islam",
                      Status_Pernikahan: "Belum Menikah",
                      Jumlah_Anak: 0,
                      Alamat_Domisili: "",
                      Tanggal_Lahir: "",
                      Jenis_Kelamin: "Laki-laki",
                      No_BPJS_Kesehatan: "",
                      No_BPJS_Ketenagakerjaan: "",
                      Tanggal_Akhir_Kontrak: "",
                      Expired_Sertifikat: "",
                      Status_Aktif: "Aktif",
                      Tanggal_Resign: "",
                    });
                    setShowKaryawanModal(true);
                  }}
                  className="bg-amber-600 hover:bg-amber-700 text-white px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition"
                >
                  <Plus className="w-4 h-4" /> Tambah Karyawan Baru
                </button>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold text-slate-500 uppercase">
                    <th className="py-3.5 px-4">Karyawan & NIK</th>
                    <th className="py-3.5 px-4">Departemen & Kontrak</th>
                    <th className="py-3.5 px-4">Kontak, Alamat & BPJS</th>
                    <th className="py-3.5 px-4 text-center">Cuti Tahunan</th>
                    <th className="py-3.5 px-4 text-center">Saldo DP</th>
                    <th className="py-3.5 px-4 text-right">Aksi HR</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {filteredKaryawan.map((emp) => {
                    const daysKontrak = getDaysUntil(emp.Tanggal_Akhir_Kontrak);
                    const daysCert = getDaysUntil(emp.Expired_Sertifikat);
                    const isResign =
                      String(emp.Status_Aktif || "Aktif") === "Resign";

                    return (
                      <tr
                        key={emp.ID_Karyawan}
                        className={`transition ${
                          isResign
                            ? "bg-slate-100/80 opacity-75"
                            : "hover:bg-slate-50/70"
                        }`}
                      >
                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-3">
                            {emp.Link_Foto ? (
                              <img
                                src={getDirectDriveImageUrl(emp.Link_Foto)}
                                alt={emp.Nama_Lengkap}
                                className="w-10 h-10 rounded-full object-cover border border-slate-200"
                              />
                            ) : (
                              <div className="w-10 h-10 rounded-full bg-slate-800 text-white font-bold flex items-center justify-center">
                                {getInitials(emp.Nama_Lengkap)}
                              </div>
                            )}
                            <div>
                              <div className="font-bold text-slate-900 flex flex-wrap items-center gap-1.5">
                                {emp.Nama_Lengkap}
                                <span
                                  className={`text-[10px] px-1.5 py-0.5 rounded font-bold ${
                                    emp.Role === "HR"
                                      ? "bg-rose-100 text-rose-700"
                                      : emp.Role === "GM"
                                      ? "bg-purple-100 text-purple-700"
                                      : emp.Role === "HOD"
                                      ? "bg-amber-100 text-amber-800"
                                      : "bg-slate-100 text-slate-600"
                                  }`}
                                >
                                  {emp.Role}
                                </span>
                                {isResign && (
                                  <span className="text-[10px] px-1.5 py-0.5 rounded font-bold bg-rose-600 text-white">
                                    RESIGN
                                  </span>
                                )}
                              </div>
                              <p className="text-[11px] text-slate-500">
                                ID: {emp.ID_Karyawan} • PIN: {emp.PIN_Login}
                              </p>
                              <p className="text-[10px] text-slate-400">
                                NIK: {emp.NIK_KTP || "-"} •{" "}
                                {emp.Jenis_Kelamin || "-"}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="py-3.5 px-4">
                          <p className="font-bold text-slate-800">
                            {emp.Departemen} — {emp.Jabatan}
                          </p>
                          <p className="text-[11px] text-amber-700 font-medium">
                            Masa Kerja: {getMasaKerjaDetail(emp.Tanggal_Join)}
                          </p>
                          <div className="flex flex-wrap items-center gap-1 mt-1">
                            <span className="inline-block text-[10px] bg-slate-100 px-2 py-0.5 rounded text-slate-600 font-semibold">
                              {emp.Status_Karyawan}
                            </span>
                            {emp.Tanggal_Akhir_Kontrak && (
                              <span
                                className={`inline-block text-[10px] px-2 py-0.5 rounded font-bold ${
                                  daysKontrak !== null && daysKontrak <= 30
                                    ? "bg-rose-100 text-rose-700"
                                    : "bg-blue-50 text-blue-700"
                                }`}
                              >
                                Exp Kontrak:{" "}
                                {formatDateID(emp.Tanggal_Akhir_Kontrak)}
                              </span>
                            )}
                          </div>
                          {emp.Sertifikat_Khusus &&
                            emp.Sertifikat_Khusus !== "-" && (
                              <p
                                className={`text-[10px] mt-1 font-semibold ${
                                  daysCert !== null && daysCert <= 30
                                    ? "text-rose-600"
                                    : "text-slate-500"
                                }`}
                              >
                                Sertifikat: {emp.Sertifikat_Khusus}{" "}
                                {emp.Expired_Sertifikat
                                  ? `(Exp: ${formatDateID(
                                      emp.Expired_Sertifikat
                                    )})`
                                  : ""}
                              </p>
                            )}
                        </td>

                        <td className="py-3.5 px-4 text-[11px] text-slate-600 space-y-0.5 max-w-xs">
                          <p className="flex items-start gap-1">
                            <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                            <span className="line-clamp-1">
                              {emp.Alamat_Domisili || "-"}
                            </span>
                          </p>
                          <p>
                            HP: <strong>{emp.No_HP_Staff || "-"}</strong> •
                            Darurat: {emp.No_HP_Darurat || "-"}
                          </p>
                          <p className="text-[10px] text-slate-500">
                            BPJS Kes:{" "}
                            <strong>{emp.No_BPJS_Kesehatan || "-"}</strong> •
                            TK:{" "}
                            <strong>
                              {emp.No_BPJS_Ketenagakerjaan || "-"}
                            </strong>
                          </p>
                          <p className="text-[10px] text-slate-400">
                            {emp.Agama} | {emp.Status_Pernikahan} (
                            {emp.Jumlah_Anak || 0} Anak) • Seragam:{" "}
                            {emp.Ukuran_Seragam}
                          </p>
                        </td>

                        <td className="py-3.5 px-4 text-center">
                          <span className="inline-block bg-emerald-50 text-emerald-700 border border-emerald-200 font-black px-2.5 py-1 rounded-lg">
                            {emp.Sisa_Cuti_Tahunan ?? 0} Hari
                          </span>
                        </td>

                        <td className="py-3.5 px-4 text-center">
                          <span className="inline-block bg-amber-50 text-amber-700 border border-amber-200 font-black px-2.5 py-1 rounded-lg">
                            {emp.Sisa_DP ?? 0} Hari
                          </span>
                        </td>

                        <td className="py-3.5 px-4 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              onClick={() => {
                                setAdjustTarget(emp);
                                setAdjustForm({
                                  Jenis_Saldo: "DP",
                                  Jumlah: 1,
                                  Tanggal_Dapat: getTodayStr(),
                                  Keterangan: "",
                                });
                                setShowAdjustModal(true);
                              }}
                              className="px-2.5 py-1.5 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-700 font-bold text-[11px]"
                              title="Tambah/Kurangi Saldo Manual"
                            >
                              + DP / Cuti
                            </button>
                            <button
                              onClick={() => {
                                setIsEditMode(true);
                                setFotoPreview(
                                  getDirectDriveImageUrl(emp.Link_Foto)
                                );
                                setFormKaryawan({
                                  ID_Karyawan: emp.ID_Karyawan,
                                  NIK_KTP: emp.NIK_KTP || "",
                                  Nama_Lengkap: emp.Nama_Lengkap,
                                  Departemen: emp.Departemen,
                                  Jabatan: emp.Jabatan,
                                  Status_Karyawan:
                                    emp.Status_Karyawan || "PKWT (Kontrak)",
                                  Tanggal_Join: emp.Tanggal_Join || "",
                                  Email: emp.Email || "",
                                  No_HP_Staff: emp.No_HP_Staff || "",
                                  No_HP_Darurat: emp.No_HP_Darurat || "",
                                  Ukuran_Seragam: emp.Ukuran_Seragam || "L",
                                  Sertifikat_Khusus:
                                    emp.Sertifikat_Khusus || "",
                                  PIN_Login: emp.PIN_Login || "123456",
                                  Role: emp.Role || "STAFF",
                                  Sisa_Cuti_Tahunan: Number(
                                    emp.Sisa_Cuti_Tahunan || 0
                                  ),
                                  Sisa_DP: Number(emp.Sisa_DP || 0),
                                  Link_Foto: emp.Link_Foto || "",
                                  fotoBase64: "",
                                  Agama: emp.Agama || "Islam",
                                  Status_Pernikahan:
                                    emp.Status_Pernikahan || "Belum Menikah",
                                  Jumlah_Anak: Number(emp.Jumlah_Anak || 0),
                                  Alamat_Domisili: emp.Alamat_Domisili || "",
                                  Tanggal_Lahir: emp.Tanggal_Lahir || "",
                                  Jenis_Kelamin:
                                    emp.Jenis_Kelamin || "Laki-laki",
                                  No_BPJS_Kesehatan:
                                    emp.No_BPJS_Kesehatan || "",
                                  No_BPJS_Ketenagakerjaan:
                                    emp.No_BPJS_Ketenagakerjaan || "",
                                  Tanggal_Akhir_Kontrak:
                                    emp.Tanggal_Akhir_Kontrak || "",
                                  Expired_Sertifikat:
                                    emp.Expired_Sertifikat || "",
                                  Status_Aktif: emp.Status_Aktif || "Aktif",
                                  Tanggal_Resign: emp.Tanggal_Resign || "",
                                });
                                setShowKaryawanModal(true);
                              }}
                              className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700"
                              title="Edit Data Karyawan"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => handleDeleteKaryawan(emp)}
                              className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600"
                              title="Hapus Karyawan"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ================================================================= */}
        {/* KONTEN TAB HR: AUDIT KONTRAK & SERTIFIKAT (EXPIRY ALERTS)         */}
        {/* ================================================================= */}
        {isHR && activeTab === "audit_alerts" && (
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="p-5 border-b border-slate-200">
              <h2 className="font-bold text-slate-900 flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-rose-600" />
                Monitoring Peringatan Dini Kontrak PKWT/DW & Sertifikat Khusus (≤
                30 Hari)
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Daftar karyawan aktif yang masa kontraknya atau masa berlaku
                sertifikatnya (Food Handler / KTA / K3) akan habis dalam 30 hari
                atau sudah kedaluwarsa.
              </p>
            </div>

            {expiryAlerts.length === 0 ? (
              <div className="p-10 text-center text-sm text-emerald-700 font-semibold">
                Seluruh masa kontrak dan sertifikat karyawan aktif dalam kondisi
                aman (&gt; 30 hari).
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold text-slate-500 uppercase">
                      <th className="py-3.5 px-4">Karyawan</th>
                      <th className="py-3.5 px-4">Departemen & Status</th>
                      <th className="py-3.5 px-4">Status Kontrak</th>
                      <th className="py-3.5 px-4">Status Sertifikat Khusus</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs">
                    {expiryAlerts.map((emp) => {
                      const dKontrak = getDaysUntil(emp.Tanggal_Akhir_Kontrak);
                      const dCert = getDaysUntil(emp.Expired_Sertifikat);

                      return (
                        <tr key={emp.ID_Karyawan} className="hover:bg-slate-50">
                          <td className="py-3.5 px-4 font-bold text-slate-900">
                            {emp.Nama_Lengkap} ({emp.ID_Karyawan})
                          </td>
                          <td className="py-3.5 px-4">
                            {emp.Departemen} • {emp.Status_Karyawan}
                          </td>
                          <td className="py-3.5 px-4">
                            {dKontrak !== null && dKontrak <= 30 ? (
                              <span className="inline-block bg-rose-100 text-rose-700 px-2.5 py-1 rounded-lg font-bold">
                                {dKontrak < 0
                                  ? `Expired (${Math.abs(dKontrak)} hr lalu)`
                                  : `Habis dalam ${dKontrak} hari`}{" "}
                                • {formatDateID(emp.Tanggal_Akhir_Kontrak)}
                              </span>
                            ) : (
                              <span className="text-slate-400">
                                {emp.Tanggal_Akhir_Kontrak
                                  ? formatDateID(emp.Tanggal_Akhir_Kontrak)
                                  : "PKWTT / Tetap"}
                              </span>
                            )}
                          </td>
                          <td className="py-3.5 px-4">
                            {dCert !== null && dCert <= 30 ? (
                              <span className="inline-block bg-amber-100 text-amber-800 px-2.5 py-1 rounded-lg font-bold">
                                {emp.Sertifikat_Khusus}:{" "}
                                {dCert < 0
                                  ? `Expired (${Math.abs(dCert)} hr lalu)`
                                  : `Habis ${dCert} hari lagi`}{" "}
                                • {formatDateID(emp.Expired_Sertifikat)}
                              </span>
                            ) : (
                              <span className="text-slate-400">
                                {emp.Sertifikat_Khusus || "-"}
                              </span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* ================================================================= */}
        {/* KONTEN TAB HR 2: APPROVAL FINAL HR & MONITORING                   */}
        {/* ================================================================= */}
        {isHR && activeTab === "approval" && (
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="p-5 border-b border-slate-200">
              <h2 className="font-bold text-slate-900">
                Antrean Approval Final HR & Monitoring Seluruh Pengajuan
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Pengajuan berstatus <strong>Pending HR</strong> telah disetujui
                oleh HOD / GM dan siap untuk eksekusi pemotongan/penambahan
                saldo.
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold text-slate-500 uppercase">
                    <th className="py-3.5 px-4">Pemohon</th>
                    <th className="py-3.5 px-4">Jenis & Jadwal</th>
                    <th className="py-3.5 px-4">Approval Tahap 1 (HOD/GM)</th>
                    <th className="py-3.5 px-4">Status & Catatan HR</th>
                    <th className="py-3.5 px-4 text-right">Aksi Final HR</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {pengajuanList.map((p) => {
                    const isFinalDone =
                      p.Status === "Approved" || p.Status === "Rejected";
                    return (
                      <tr key={p.ID_Pengajuan} className="hover:bg-slate-50/70">
                        <td className="py-3.5 px-4">
                          <p className="font-bold text-slate-900">{p.Nama}</p>
                          <p className="text-[11px] text-slate-500">
                            {p.Departemen} • ID: {p.ID_Karyawan}
                          </p>
                          <p className="text-[10px] text-slate-400">
                            Pengganti: {p.PIC_Pengganti || "-"}
                          </p>
                        </td>

                        <td className="py-3.5 px-4">
                          <span className="font-bold text-slate-800">
                            {p.Jenis_Cuti}
                          </span>
                          <p className="text-[11px] text-slate-600">
                            {formatDateID(p.Tanggal_Mulai)} s/d{" "}
                            {formatDateID(p.Tanggal_Selesai)} (
                            <strong>{p.Jumlah_Hari} Hari</strong>)
                          </p>
                          <p className="text-[11px] text-slate-500 italic mt-0.5">
                            &ldquo;{p.Alasan}&rdquo;
                          </p>
                        </td>

                        <td className="py-3.5 px-4">
                          {p.Approval_Tahap_1 && p.Approval_Tahap_1 !== "-" ? (
                            <div>
                              <span className="inline-block bg-emerald-50 text-emerald-700 border border-emerald-200 px-2 py-0.5 rounded font-bold text-[11px]">
                                ✓ {p.Approval_Tahap_1}
                              </span>
                              {p.Catatan_Tahap_1 &&
                                p.Catatan_Tahap_1 !== "-" && (
                                  <p className="text-[11px] text-slate-500 mt-1">
                                    Catatan: {p.Catatan_Tahap_1}
                                  </p>
                                )}
                            </div>
                          ) : (
                            <span className="text-slate-400 italic text-[11px]">
                              Menunggu HOD / GM
                            </span>
                          )}
                        </td>

                        <td className="py-3.5 px-4">
                          {renderStatusBadge(p.Status)}
                          {p.Catatan_HR && p.Catatan_HR !== "-" && (
                            <p className="text-[11px] text-slate-500 mt-1">
                              HR: {p.Catatan_HR}
                            </p>
                          )}
                        </td>

                        <td className="py-3.5 px-4 text-right">
                          {!isFinalDone ? (
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                onClick={() =>
                                  handleProsesCuti(
                                    p.ID_Pengajuan,
                                    "Approved",
                                    p.Status === "Pending HR"
                                      ? "Approval Final HR"
                                      : "Bypass Approval HR"
                                  )
                                }
                                className="bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-1.5 rounded-lg font-bold text-[11px]"
                              >
                                {p.Status === "Pending HR"
                                  ? "Approve Final"
                                  : "Bypass Approve"}
                              </button>
                              <button
                                onClick={() =>
                                  handleProsesCuti(
                                    p.ID_Pengajuan,
                                    "Rejected",
                                    "Penolakan HR"
                                  )
                                }
                                className="bg-rose-600 hover:bg-rose-700 text-white px-3 py-1.5 rounded-lg font-bold text-[11px]"
                              >
                                Reject
                              </button>
                            </div>
                          ) : (
                            <span className="text-[11px] text-slate-400 font-semibold">
                              Selesai
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ================================================================= */}
        {/* KONTEN TAB HR 3: MONITORING EXPIRED DP (3 BULAN)                  */}
        {/* ================================================================= */}
        {isHR && activeTab === "dp_monitor" && (
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="p-5 border-b border-slate-200">
              <h2 className="font-bold text-slate-900">
                Monitoring Masa Berlaku Saldo DP (FIFO 3 Bulan)
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Saldo DP otomatis hangus setelah melewati tanggal kedaluwarsa (3
                bulan dari tanggal masuk libur).
              </p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold text-slate-500 uppercase">
                    <th className="py-3.5 px-4">Karyawan</th>
                    <th className="py-3.5 px-4">Tanggal Dapat</th>
                    <th className="py-3.5 px-4">Batas Berlaku (Expired)</th>
                    <th className="py-3.5 px-4 text-center">Sisa Aktif</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {dpDetails.length === 0 ? (
                    <tr>
                      <td
                        colSpan={4}
                        className="py-8 text-center text-slate-400"
                      >
                        Belum ada batch saldo DP aktif saat ini.
                      </td>
                    </tr>
                  ) : (
                    dpDetails.map((d) => (
                      <tr key={d.ID_DP} className="hover:bg-slate-50">
                        <td className="py-3.5 px-4 font-bold text-slate-900">
                          {d.Nama} ({d.ID_Karyawan})
                        </td>
                        <td className="py-3.5 px-4">
                          {formatDateID(d.Tanggal_Dapat)}
                        </td>
                        <td className="py-3.5 px-4 font-bold text-rose-600">
                          {formatDateID(d.Tanggal_Expired)}
                        </td>
                        <td className="py-3.5 px-4 text-center">
                          <span className="bg-amber-100 text-amber-800 px-2.5 py-1 rounded-lg font-black">
                            {d.Sisa_Aktif} / {d.Jumlah_Awal} Hari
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

        {/* ================================================================= */}
        {/* KONTEN TAB HR 4: LOG MUTASI CUTI / DP                             */}
        {/* ================================================================= */}
        {isHR && activeTab === "logs" && (
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="p-5 border-b border-slate-200">
              <h2 className="font-bold text-slate-900">
                Audit Log Mutasi Saldo Cuti & DP
              </h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold text-slate-500 uppercase">
                    <th className="py-3.5 px-4">Tanggal</th>
                    <th className="py-3.5 px-4">Karyawan</th>
                    <th className="py-3.5 px-4">Jenis Mutasi</th>
                    <th className="py-3.5 px-4 text-center">Perubahan</th>
                    <th className="py-3.5 px-4">Keterangan</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {logList.map((l, i) => (
                    <tr key={i} className="hover:bg-slate-50">
                      <td className="py-3 px-4">{formatDateID(l.Tanggal)}</td>
                      <td className="py-3 px-4 font-bold">{l.Nama}</td>
                      <td className="py-3 px-4">{l.Tipe_Transaksi}</td>
                      <td className="py-3 px-4 text-center font-black">
                        <span
                          className={
                            Number(l.Jumlah) >= 0
                              ? "text-emerald-600"
                              : "text-rose-600"
                          }
                        >
                          {Number(l.Jumlah) > 0 ? `+${l.Jumlah}` : l.Jumlah}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-slate-500">
                        {l.Keterangan_HR}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ================================================================= */}
        {/* KONTEN TAB HOD / GM: APPROVAL TIM DEPARTEMEN / HOD & HR           */}
        {/* ================================================================= */}
        {!isHR && isHODorGM && activeTab === "team_approval" && (
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="p-5 border-b border-slate-200">
              <h2 className="font-bold text-slate-900">
                {userRole === "GM"
                  ? "Persetujuan Cuti Para HOD / Department Head & HR"
                  : `Persetujuan Cuti Staf Departemen ${user.Departemen}`}
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Setelah Anda klik <strong>Approve</strong>, pengajuan akan
                otomatis diteruskan ke <strong>HR / HR Manager</strong> untuk
                persetujuan akhir dan penyesuaian saldo.
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold text-slate-500 uppercase">
                    <th className="py-3.5 px-4">Nama Pemohon</th>
                    <th className="py-3.5 px-4">Jenis & Jadwal</th>
                    <th className="py-3.5 px-4">PIC Pengganti</th>
                    <th className="py-3.5 px-4">Status Saat Ini</th>
                    <th className="py-3.5 px-4 text-right">Keputusan Anda</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {teamApprovalList.length === 0 ? (
                    <tr>
                      <td
                        colSpan={5}
                        className="py-8 text-center text-slate-400"
                      >
                        Tidak ada pengajuan tim yang menunggu persetujuan Anda.
                      </td>
                    </tr>
                  ) : (
                    teamApprovalList.map((p) => {
                      const canApprove =
                        (userRole === "HOD" && p.Status === "Pending HOD") ||
                        (userRole === "GM" && p.Status === "Pending GM");
                      return (
                        <tr
                          key={p.ID_Pengajuan}
                          className="hover:bg-slate-50/70"
                        >
                          <td className="py-3.5 px-4">
                            <p className="font-bold text-slate-900">{p.Nama}</p>
                            <p className="text-[11px] text-slate-500">
                              {p.Departemen} • ID: {p.ID_Karyawan}
                            </p>
                          </td>
                          <td className="py-3.5 px-4">
                            <p className="font-bold text-slate-800">
                              {p.Jenis_Cuti}
                            </p>
                            <p className="text-[11px] text-slate-600">
                              {formatDateID(p.Tanggal_Mulai)} s/d{" "}
                              {formatDateID(p.Tanggal_Selesai)} (
                              <strong>{p.Jumlah_Hari} Hari</strong>)
                            </p>
                            <p className="text-[11px] text-slate-500 italic">
                              &ldquo;{p.Alasan}&rdquo;
                            </p>
                          </td>
                          <td className="py-3.5 px-4 font-semibold text-slate-700">
                            {p.PIC_Pengganti || "-"}
                          </td>
                          <td className="py-3.5 px-4">
                            {renderStatusBadge(p.Status)}
                          </td>
                          <td className="py-3.5 px-4 text-right">
                            {canApprove ? (
                              <div className="inline-flex items-center gap-1.5">
                                <button
                                  onClick={() =>
                                    handleProsesCuti(
                                      p.ID_Pengajuan,
                                      "Approved",
                                      userRole === "GM" ? "GM" : "HOD"
                                    )
                                  }
                                  className="bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-1.5 rounded-lg font-bold text-[11px]"
                                >
                                  Approve → HR
                                </button>
                                <button
                                  onClick={() =>
                                    handleProsesCuti(
                                      p.ID_Pengajuan,
                                      "Rejected",
                                      userRole === "GM" ? "GM" : "HOD"
                                    )
                                  }
                                  className="bg-rose-600 hover:bg-rose-700 text-white px-3 py-1.5 rounded-lg font-bold text-[11px]"
                                >
                                  Reject
                                </button>
                              </div>
                            ) : (
                              <span className="text-[11px] text-emerald-700 font-semibold">
                                ✓ Sudah Diproses
                              </span>
                            )}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ================================================================= */}
        {/* KONTEN TAB FORM PENGAJUAN CUTI / DP (BERLAKU UNTUK STAFF/HOD/GM/HR)*/}
        {/* ================================================================= */}
        {activeTab === "pengajuan" && (
          <div className="space-y-6">
            {/* Kartu Saldo Pribadi khusus saat HR membuka tab Pengajuan Cuti */}
            {isHR && (
              <div className="max-w-2xl mx-auto grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="bg-white p-4 rounded-2xl shadow-sm border border-emerald-200 flex items-center justify-between">
                  <div>
                    <p className="text-[11px] font-bold text-slate-400 uppercase">
                      Sisa Cuti Tahunan Pribadi
                    </p>
                    <p className="text-2xl font-black text-emerald-600 mt-0.5">
                      {user.Sisa_Cuti_Tahunan ?? 0}{" "}
                      <span className="text-xs font-semibold text-slate-500">
                        Hari
                      </span>
                    </p>
                  </div>
                  <CalendarDays className="w-8 h-8 text-emerald-500/30" />
                </div>

                <div className="bg-white p-4 rounded-2xl shadow-sm border border-amber-200 flex items-center justify-between">
                  <div>
                    <p className="text-[11px] font-bold text-slate-400 uppercase">
                      Sisa Saldo DP Pribadi
                    </p>
                    <p className="text-2xl font-black text-amber-600 mt-0.5">
                      {user.Sisa_DP ?? 0}{" "}
                      <span className="text-xs font-semibold text-slate-500">
                        Hari
                      </span>
                    </p>
                  </div>
                  <Sparkles className="w-8 h-8 text-amber-500/30" />
                </div>
              </div>
            )}

            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 sm:p-8 max-w-2xl mx-auto">
              <div className="text-center border-b border-slate-100 pb-4">
                <h2 className="font-bold text-lg text-slate-900">
                  Formulir Pengajuan Cuti / Day Off Payment (DP)
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  Alur persetujuan pengajuan Anda:{" "}
                  <span className="font-bold text-amber-700">
                    {statusNextApprover}
                  </span>
                </p>
              </div>

              <form onSubmit={handleAjukanCuti} className="mt-5 space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase mb-1.5">
                    Jenis Pengajuan
                  </label>
                  <select
                    value={formCuti.Jenis_Cuti}
                    onChange={(e) =>
                      setFormCuti({ ...formCuti, Jenis_Cuti: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-semibold"
                  >
                    <option value="Cuti Tahunan">
                      Cuti Tahunan (Sisa: {user.Sisa_Cuti_Tahunan ?? 0} Hari)
                    </option>
                    <option
                      value="Day Off Payment (DP)"
                      disabled={Number(user.Sisa_DP || 0) <= 0}
                    >
                      Day Off Payment / DP (Sisa: {user.Sisa_DP ?? 0} Hari)
                    </option>
                    {isEligibleDP && (
                      <option value="Klaim Saldo DP (Masuk Hari Libur)">
                        Pengajuan Saldo DP (Masuk Kerja di Hari Libur / PH)
                      </option>
                    )}
                    <option value="Cuti Sakit (Surat Dokter)">
                      Cuti Sakit (Lampirkan Surat Dokter)
                    </option>
                    <option value="Izin Khusus (Menikah/Duka/dll)">
                      Izin Khusus (Menikah / Keluarga Inti Meninggal /
                      Melahirkan)
                    </option>
                  </select>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-600 uppercase mb-1.5">
                      Tanggal Mulai
                    </label>
                    <input
                      type="date"
                      required
                      min={getMinBackdateStr()}
                      value={formCuti.Tanggal_Mulai}
                      onChange={(e) =>
                        setFormCuti({
                          ...formCuti,
                          Tanggal_Mulai: e.target.value,
                        })
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-600 uppercase mb-1.5">
                      Tanggal Selesai
                    </label>
                    <input
                      type="date"
                      required
                      min={formCuti.Tanggal_Mulai || getMinBackdateStr()}
                      value={formCuti.Tanggal_Selesai}
                      onChange={(e) =>
                        setFormCuti({
                          ...formCuti,
                          Tanggal_Selesai: e.target.value,
                        })
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-600 uppercase mb-1.5">
                      Total Hari
                    </label>
                    <input
                      type="number"
                      min={1}
                      required
                      value={formCuti.Jumlah_Hari}
                      onChange={(e) =>
                        setFormCuti({
                          ...formCuti,
                          Jumlah_Hari: Number(e.target.value),
                        })
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-bold bg-slate-50"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase mb-1.5">
                    Rekan Pengganti Shift (PIC Back-up)
                  </label>
                  <select
                    value={formCuti.PIC_Pengganti}
                    onChange={(e) =>
                      setFormCuti({
                        ...formCuti,
                        PIC_Pengganti: e.target.value,
                      })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                  >
                    <option value="">-- Pilih Rekan Satu Departemen --</option>
                    {rekanDept.map((r) => (
                      <option key={r.ID_Karyawan} value={r.Nama_Lengkap}>
                        {r.Nama_Lengkap} ({r.Jabatan})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase mb-1.5">
                    Alasan / Keterangan
                  </label>
                  <textarea
                    rows={3}
                    required
                    placeholder="Jelaskan keperluan cuti atau keterangan masuk hari libur..."
                    value={formCuti.Alasan}
                    onChange={(e) =>
                      setFormCuti({ ...formCuti, Alasan: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-amber-600 hover:bg-amber-700 text-white font-bold py-3 rounded-xl shadow transition"
                >
                  {loading ? "Mengirim..." : "Kirim Pengajuan"}
                </button>
              </form>
            </div>

            {/* Riwayat Pengajuan Pribadi HR langsung di bawah form */}
            {isHR && (
              <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden max-w-4xl mx-auto">
                <div className="p-5 border-b border-slate-200">
                  <h3 className="font-bold text-slate-900 text-sm">
                    Riwayat Pengajuan Cuti / DP Pribadi Anda ({user.Nama_Lengkap})
                  </h3>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold text-slate-500 uppercase">
                        <th className="py-3 px-4">Jenis Pengajuan</th>
                        <th className="py-3 px-4">Jadwal</th>
                        <th className="py-3 px-4">Status Approval</th>
                        <th className="py-3 px-4">Catatan GM & HR</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-xs">
                      {myPersonalPengajuan.length === 0 ? (
                        <tr>
                          <td
                            colSpan={4}
                            className="py-6 text-center text-slate-400"
                          >
                            Belum ada riwayat pengajuan pribadi.
                          </td>
                        </tr>
                      ) : (
                        myPersonalPengajuan.map((p) => (
                          <tr key={p.ID_Pengajuan}>
                            <td className="py-3 px-4 font-bold">
                              {p.Jenis_Cuti}
                            </td>
                            <td className="py-3 px-4">
                              {formatDateID(p.Tanggal_Mulai)} s/d{" "}
                              {formatDateID(p.Tanggal_Selesai)} ({p.Jumlah_Hari}{" "}
                              Hari)
                            </td>
                            <td className="py-3 px-4">
                              {renderStatusBadge(p.Status)}
                            </td>
                            <td className="py-3 px-4 text-slate-600">
                              {p.Approval_Tahap_1 &&
                                p.Approval_Tahap_1 !== "-" && (
                                  <p>
                                    GM: <strong>{p.Approval_Tahap_1}</strong> (
                                    {p.Catatan_Tahap_1 || "-"})
                                  </p>
                                )}
                              {p.Catatan_HR && p.Catatan_HR !== "-" && (
                                <p>
                                  Final: <strong>{p.Catatan_HR}</strong>
                                </p>
                              )}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ================================================================= */}
        {/* KONTEN TAB KARYAWAN: RIWAYAT PENGAJUAN SAYA                       */}
        {/* ================================================================= */}
        {!isHR && activeTab === "riwayat" && (
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="p-5 border-b border-slate-200">
              <h2 className="font-bold text-slate-900">
                Riwayat Pengajuan Cuti & DP Anda
              </h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold text-slate-500 uppercase">
                    <th className="py-3.5 px-4">Jenis Pengajuan</th>
                    <th className="py-3.5 px-4">Jadwal</th>
                    <th className="py-3.5 px-4">Status Approval</th>
                    <th className="py-3.5 px-4">Catatan Approver & HR</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {pengajuanList.length === 0 ? (
                    <tr>
                      <td
                        colSpan={4}
                        className="py-8 text-center text-slate-400"
                      >
                        Belum ada riwayat pengajuan.
                      </td>
                    </tr>
                  ) : (
                    pengajuanList.map((p) => (
                      <tr key={p.ID_Pengajuan}>
                        <td className="py-3.5 px-4 font-bold">
                          {p.Jenis_Cuti}
                        </td>
                        <td className="py-3.5 px-4">
                          {formatDateID(p.Tanggal_Mulai)} s/d{" "}
                          {formatDateID(p.Tanggal_Selesai)} ({p.Jumlah_Hari}{" "}
                          Hari)
                        </td>
                        <td className="py-3.5 px-4">
                          {renderStatusBadge(p.Status)}
                        </td>
                        <td className="py-3.5 px-4 text-slate-600 space-y-0.5">
                          {p.Approval_Tahap_1 && p.Approval_Tahap_1 !== "-" && (
                            <p>
                              Tahap 1: <strong>{p.Approval_Tahap_1}</strong> (
                              {p.Catatan_Tahap_1 || "-"})
                            </p>
                          )}
                          {p.Catatan_HR && p.Catatan_HR !== "-" && (
                            <p>
                              HR: <strong>{p.Catatan_HR}</strong>
                            </p>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ================================================================= */}
        {/* KONTEN TAB KARYAWAN: RINCIAN DP & MUTASI                          */}
        {/* ================================================================= */}
        {!isHR && activeTab === "dp_saya" && (
          <div className="space-y-6">
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
              <div className="p-5 border-b border-slate-200">
                <h2 className="font-bold text-slate-900">
                  Saldo DP Aktif Anda (Masa Berlaku 3 Bulan)
                </h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold text-slate-500 uppercase">
                      <th className="py-3 px-4">Tanggal Dapat</th>
                      <th className="py-3 px-4">Batas Berlaku (Expired)</th>
                      <th className="py-3 px-4 text-center">Sisa Aktif</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs">
                    {dpDetails.length === 0 ? (
                      <tr>
                        <td
                          colSpan={3}
                          className="py-6 text-center text-slate-400"
                        >
                          Tidak ada saldo DP aktif.
                        </td>
                      </tr>
                    ) : (
                      dpDetails.map((d) => (
                        <tr key={d.ID_DP}>
                          <td className="py-3 px-4">
                            {formatDateID(d.Tanggal_Dapat)}
                          </td>
                          <td className="py-3 px-4 font-bold text-rose-600">
                            {formatDateID(d.Tanggal_Expired)}
                          </td>
                          <td className="py-3 px-4 text-center font-black text-amber-700">
                            {d.Sisa_Aktif} Hari
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
              <div className="p-5 border-b border-slate-200">
                <h2 className="font-bold text-slate-900">
                  Riwayat Mutasi Cuti & DP Anda
                </h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold text-slate-500 uppercase">
                      <th className="py-3 px-4">Tanggal</th>
                      <th className="py-3 px-4">Transaksi</th>
                      <th className="py-3 px-4 text-center">Jumlah</th>
                      <th className="py-3 px-4">Keterangan</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs">
                    {logList.map((l, idx) => (
                      <tr key={idx}>
                        <td className="py-3 px-4">
                          {formatDateID(l.Tanggal)}
                        </td>
                        <td className="py-3 px-4 font-bold">
                          {l.Tipe_Transaksi}
                        </td>
                        <td className="py-3 px-4 text-center font-black">
                          {Number(l.Jumlah) > 0 ? `+${l.Jumlah}` : l.Jumlah}
                        </td>
                        <td className="py-3 px-4 text-slate-500">
                          {l.Keterangan_HR}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* =================================================================== */}
      {/* MODAL TAMBAH / EDIT KARYAWAN (HR) - LENGKAP DENGAN KOLOM AUDIT      */}
      {/* =================================================================== */}
      {showKaryawanModal && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-3xl w-full p-6 sm:p-8 shadow-2xl my-8 max-h-[92vh] overflow-y-auto">
            <h2 className="text-xl font-bold text-slate-900">
              {isEditMode
                ? "Edit Data Karyawan (Standar Audit Hotel)"
                : "Tambah Karyawan Baru (Standar Audit Hotel)"}
            </h2>

            <form onSubmit={handleSaveKaryawan} className="mt-5 space-y-4">
              {/* Upload Foto */}
              <div className="flex items-center gap-4 bg-slate-50 p-3.5 rounded-2xl border border-slate-200">
                {fotoPreview ? (
                  <img
                    src={fotoPreview}
                    alt="Preview"
                    className="w-16 h-16 rounded-2xl object-cover border"
                  />
                ) : (
                  <div className="w-16 h-16 rounded-2xl bg-slate-200 flex items-center justify-center text-slate-500">
                    <Camera className="w-6 h-6" />
                  </div>
                )}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Foto Profil Karyawan (Opsional)
                  </label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFotoUpload}
                    className="text-xs text-slate-500"
                  />
                </div>
              </div>

              {/* Identitas Dasar */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    ID Karyawan *
                  </label>
                  <input
                    type="text"
                    required
                    disabled={isEditMode}
                    placeholder="Contoh: 00075"
                    value={formKaryawan.ID_Karyawan}
                    onChange={(e) =>
                      setFormKaryawan({
                        ...formKaryawan,
                        ID_Karyawan: e.target.value,
                      })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-bold disabled:bg-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    Nama Lengkap *
                  </label>
                  <input
                    type="text"
                    required
                    value={formKaryawan.Nama_Lengkap}
                    onChange={(e) =>
                      setFormKaryawan({
                        ...formKaryawan,
                        Nama_Lengkap: e.target.value,
                      })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
              </div>

              {/* Departemen & Jabatan */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    Departemen Hotel
                  </label>
                  <select
                    value={formKaryawan.Departemen}
                    onChange={(e) =>
                      setFormKaryawan({
                        ...formKaryawan,
                        Departemen: e.target.value,
                      })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                  >
                    {DEPARTEMEN_HOTEL.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    Jabatan
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Contoh: Front Desk Agent / FO Manager"
                    value={formKaryawan.Jabatan}
                    onChange={(e) =>
                      setFormKaryawan({
                        ...formKaryawan,
                        Jabatan: e.target.value,
                      })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
              </div>

              {/* 1. Alamat Domisili Saat Ini */}
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">
                  Alamat Domisili Saat Ini (Standar Audit Hotel) *
                </label>
                <textarea
                  rows={2}
                  required
                  placeholder="Alamat lengkap tempat tinggal saat ini..."
                  value={formKaryawan.Alamat_Domisili}
                  onChange={(e) =>
                    setFormKaryawan({
                      ...formKaryawan,
                      Alamat_Domisili: e.target.value,
                    })
                  }
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
                />
              </div>

              {/* Kontak */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    Email Staff
                  </label>
                  <input
                    type="email"
                    value={formKaryawan.Email}
                    onChange={(e) =>
                      setFormKaryawan({
                        ...formKaryawan,
                        Email: e.target.value,
                      })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    No HP Staff (WhatsApp)
                  </label>
                  <input
                    type="text"
                    value={formKaryawan.No_HP_Staff}
                    onChange={(e) =>
                      setFormKaryawan({
                        ...formKaryawan,
                        No_HP_Staff: e.target.value,
                      })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
              </div>

              {/* 4. Status Kerja, Tanggal Join & Tanggal Habis Kontrak */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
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
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                  >
                    {STATUS_KERJA_OPTIONS.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    Tanggal Join
                  </label>
                  <input
                    type="date"
                    value={formKaryawan.Tanggal_Join}
                    onChange={(e) =>
                      setFormKaryawan({
                        ...formKaryawan,
                        Tanggal_Join: e.target.value,
                      })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                  />
                  {formKaryawan.Tanggal_Join && (
                    <p className="text-[11px] text-amber-700 font-semibold mt-1">
                      Masa kerja: {getMasaKerjaDetail(formKaryawan.Tanggal_Join)}
                    </p>
                  )}
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    {formKaryawan.Status_Karyawan.includes("PKWTT")
                      ? "Akhir Kontrak (Tetap)"
                      : "Tanggal Habis Kontrak *"}
                  </label>
                  <input
                    type="date"
                    disabled={formKaryawan.Status_Karyawan.includes("PKWTT")}
                    value={formKaryawan.Tanggal_Akhir_Kontrak}
                    onChange={(e) =>
                      setFormKaryawan({
                        ...formKaryawan,
                        Tanggal_Akhir_Kontrak: e.target.value,
                      })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm disabled:bg-slate-100"
                  />
                </div>
              </div>

              {/* 2. Tanggal Lahir, Jenis Kelamin & Keluarga */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-slate-50 p-3.5 rounded-2xl border border-slate-200">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    Jenis Kelamin
                  </label>
                  <select
                    value={formKaryawan.Jenis_Kelamin}
                    onChange={(e) =>
                      setFormKaryawan({
                        ...formKaryawan,
                        Jenis_Kelamin: e.target.value,
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white"
                  >
                    <option value="Laki-laki">Laki-laki</option>
                    <option value="Perempuan">Perempuan</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    Tanggal Lahir
                  </label>
                  <input
                    type="date"
                    value={formKaryawan.Tanggal_Lahir}
                    onChange={(e) =>
                      setFormKaryawan({
                        ...formKaryawan,
                        Tanggal_Lahir: e.target.value,
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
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
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white"
                  >
                    {["XS", "S", "M", "L", "XL", "XXL", "XXXL"].map((u) => (
                      <option key={u} value={u}>
                        {u}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    Agama
                  </label>
                  <select
                    value={formKaryawan.Agama}
                    onChange={(e) =>
                      setFormKaryawan({
                        ...formKaryawan,
                        Agama: e.target.value,
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white"
                  >
                    {[
                      "Islam",
                      "Kristen Protestan",
                      "Katolik",
                      "Hindu",
                      "Buddha",
                      "Konghucu",
                    ].map((a) => (
                      <option key={a} value={a}>
                        {a}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    Status Pernikahan
                  </label>
                  <select
                    value={formKaryawan.Status_Pernikahan}
                    onChange={(e) => {
                      const val = e.target.value;
                      setFormKaryawan({
                        ...formKaryawan,
                        Status_Pernikahan: val,
                        Jumlah_Anak:
                          val === "Belum Menikah"
                            ? 0
                            : formKaryawan.Jumlah_Anak,
                      });
                    }}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white"
                  >
                    <option value="Belum Menikah">Belum Menikah</option>
                    <option value="Menikah">Menikah</option>
                    <option value="Cerai Hidup / Mati">
                      Cerai Hidup / Mati
                    </option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    Jumlah Anak
                  </label>
                  <input
                    type="number"
                    min={0}
                    disabled={
                      formKaryawan.Status_Pernikahan === "Belum Menikah"
                    }
                    value={formKaryawan.Jumlah_Anak}
                    onChange={(e) =>
                      setFormKaryawan({
                        ...formKaryawan,
                        Jumlah_Anak: Number(e.target.value),
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white disabled:bg-slate-100"
                  />
                </div>
              </div>

              {/* 3. NIK KTP & No. BPJS Kesehatan & BPJS Ketenagakerjaan */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    NIK KTP
                  </label>
                  <input
                    type="text"
                    value={formKaryawan.NIK_KTP}
                    onChange={(e) =>
                      setFormKaryawan({
                        ...formKaryawan,
                        NIK_KTP: e.target.value,
                      })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    No. BPJS Kesehatan
                  </label>
                  <input
                    type="text"
                    placeholder="Nomor kartu BPJS Kes"
                    value={formKaryawan.No_BPJS_Kesehatan}
                    onChange={(e) =>
                      setFormKaryawan({
                        ...formKaryawan,
                        No_BPJS_Kesehatan: e.target.value,
                      })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    No. BPJS Ketenagakerjaan
                  </label>
                  <input
                    type="text"
                    placeholder="Nomor KPJ BPJS TK"
                    value={formKaryawan.No_BPJS_Ketenagakerjaan}
                    onChange={(e) =>
                      setFormKaryawan({
                        ...formKaryawan,
                        No_BPJS_Ketenagakerjaan: e.target.value,
                      })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
              </div>

              {/* 5. Kontak Darurat & Masa Berlaku Sertifikat */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    No HP Darurat
                  </label>
                  <input
                    type="text"
                    value={formKaryawan.No_HP_Darurat}
                    onChange={(e) =>
                      setFormKaryawan({
                        ...formKaryawan,
                        No_HP_Darurat: e.target.value,
                      })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    Sertifikat (Food/KTA/K3)
                  </label>
                  <input
                    type="text"
                    placeholder="Misal: Food Handler / KTA"
                    value={formKaryawan.Sertifikat_Khusus}
                    onChange={(e) =>
                      setFormKaryawan({
                        ...formKaryawan,
                        Sertifikat_Khusus: e.target.value,
                      })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    Masa Berlaku Sertifikat
                  </label>
                  <input
                    type="date"
                    value={formKaryawan.Expired_Sertifikat}
                    onChange={(e) =>
                      setFormKaryawan({
                        ...formKaryawan,
                        Expired_Sertifikat: e.target.value,
                      })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
              </div>

              {/* Status Keaktifan (Aktif / Resign) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-blue-50/70 p-3.5 rounded-2xl border border-blue-200">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Status Keaktifan Karyawan
                  </label>
                  <select
                    value={formKaryawan.Status_Aktif}
                    onChange={(e) =>
                      setFormKaryawan({
                        ...formKaryawan,
                        Status_Aktif: e.target.value,
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm font-bold bg-white"
                  >
                    <option value="Aktif">Aktif Bekerja</option>
                    <option value="Resign">Resign / Nonaktif (Arsip Audit)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Tanggal Resign (Jika Nonaktif)
                  </label>
                  <input
                    type="date"
                    disabled={formKaryawan.Status_Aktif !== "Resign"}
                    value={formKaryawan.Tanggal_Resign}
                    onChange={(e) =>
                      setFormKaryawan({
                        ...formKaryawan,
                        Tanggal_Resign: e.target.value,
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white disabled:bg-slate-100"
                  />
                </div>
              </div>

              {/* Saldo, PIN & Role Hierarki */}
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 bg-amber-50/70 p-3.5 rounded-2xl border border-amber-200">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Saldo Cuti Tahunan
                  </label>
                  <input
                    type="number"
                    step="0.25"
                    value={formKaryawan.Sisa_Cuti_Tahunan}
                    onChange={(e) =>
                      setFormKaryawan({
                        ...formKaryawan,
                        Sisa_Cuti_Tahunan: Number(e.target.value),
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm font-bold bg-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Saldo DP Awal
                  </label>
                  <input
                    type="number"
                    value={formKaryawan.Sisa_DP}
                    onChange={(e) =>
                      setFormKaryawan({
                        ...formKaryawan,
                        Sisa_DP: Number(e.target.value),
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm font-bold bg-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    PIN Login
                  </label>
                  <input
                    type="text"
                    required
                    value={formKaryawan.PIN_Login}
                    onChange={(e) =>
                      setFormKaryawan({
                        ...formKaryawan,
                        PIN_Login: e.target.value,
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm font-bold bg-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Hak Akses & Hierarki
                  </label>
                  <select
                    value={formKaryawan.Role}
                    onChange={(e) =>
                      setFormKaryawan({ ...formKaryawan, Role: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm font-bold bg-white"
                  >
                    <option value="STAFF">STAFF (Approve HOD → HR)</option>
                    <option value="HOD">HOD / MANAGER (Approve GM → HR)</option>
                    <option value="GM">GENERAL MANAGER (Approve HOD/HR)</option>
                    <option value="HR">HR / HR MANAGER (Final Approval)</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setShowKaryawanModal(false)}
                  className="px-5 py-2.5 rounded-xl border border-slate-300 text-xs font-bold text-slate-600"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-6 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold shadow"
                >
                  {loading ? "Menyimpan..." : "Simpan Data Karyawan"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* MODAL ADJUST SALDO MANUAL (HR)                                      */}
      {/* =================================================================== */}
      {showAdjustModal && adjustTarget && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl">
            <h3 className="font-bold text-lg text-slate-900">
              Adjustment Saldo Manual
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Karyawan: <strong>{adjustTarget.Nama_Lengkap}</strong> (
              {adjustTarget.ID_Karyawan})
            </p>

            <form onSubmit={handleAdjustSaldo} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">
                  Jenis Saldo
                </label>
                <select
                  value={adjustForm.Jenis_Saldo}
                  onChange={(e) =>
                    setAdjustForm({
                      ...adjustForm,
                      Jenis_Saldo: e.target.value,
                    })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-bold"
                >
                  <option value="DP">Saldo DP (Day Off Payment)</option>
                  <option value="CUTI">Saldo Cuti Tahunan</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">
                  Jumlah Hari (Gunakan tanda minus - untuk mengurangi)
                </label>
                <input
                  type="number"
                  step="0.25"
                  required
                  value={adjustForm.Jumlah}
                  onChange={(e) =>
                    setAdjustForm({
                      ...adjustForm,
                      Jumlah: Number(e.target.value),
                    })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-bold"
                />
              </div>

              {adjustForm.Jenis_Saldo === "DP" && adjustForm.Jumlah > 0 && (
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    Tanggal Masuk Hari Libur (Dasar Masa Berlaku 3 Bulan)
                  </label>
                  <input
                    type="date"
                    required
                    value={adjustForm.Tanggal_Dapat}
                    onChange={(e) =>
                      setAdjustForm({
                        ...adjustForm,
                        Tanggal_Dapat: e.target.value,
                      })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">
                  Keterangan Audit HR *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Koreksi saldo awal / Masuk PH Idul Fitri"
                  value={adjustForm.Keterangan}
                  onChange={(e) =>
                    setAdjustForm({
                      ...adjustForm,
                      Keterangan: e.target.value,
                    })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAdjustModal(false)}
                  className="px-4 py-2 rounded-xl border border-slate-300 text-xs font-bold text-slate-600"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-5 py-2 rounded-xl bg-amber-600 text-white text-xs font-bold"
                >
                  Simpan Perubahan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
