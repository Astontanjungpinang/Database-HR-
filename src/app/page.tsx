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
  AlertTriangle,
  MapPin,
  FileSpreadsheet,
  UserCog,
  User,
  Mail,
  Eye,
  EyeOff,
  KeyRound,
} from "lucide-react";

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

const LEVEL_OPTIONS = [
  { value: "7", label: "Level 7 — Rank & File / Staff (1 Hari = 2 DP)" },
  { value: "6", label: "Level 6 — Senior Staff / Technician (1 Hari = 2 DP)" },
  { value: "5", label: "Level 5 — Team Leader / Captain (1 Hari = 1 DP)" },
  { value: "4", label: "Level 4 — Supervisor / Duty Officer (1 Hari = 1 DP)" },
  { value: "3", label: "Level 3 — Asst. Manager / Jr. HOD (1 Hari = 1 DP)" },
  { value: "2", label: "Level 2 — HOD / Department Head (Tidak Berhak DP)" },
  { value: "1", label: "Level 1 — GM / Executive (Tidak Berhak DP)" },
];

function getDPMultiplier(level?: string | number): number {
  const num = Number(String(level || "7").replace(/\D/g, "")) || 7;
  if (num === 6 || num === 7) return 2;
  if (num >= 3 && num <= 5) return 1;
  return 0;
}

function getDPLevelDesc(level?: string | number): string {
  const mult = getDPMultiplier(level);
  if (mult === 2) return "1 Hari Libur = 2 DP";
  if (mult === 1) return "1 Hari Libur = 1 DP";
  return "Tidak Berhak DP";
}

const OPERATIONAL_DEPTS_EXTRA_OFF = [
  "Front Office",
  "F&B Service",
  "F&B Product",
  "Engineering",
  "Housekeeping",
];

function isOperationalDept(dept?: string): boolean {
  return OPERATIONAL_DEPTS_EXTRA_OFF.includes(String(dept || "").trim());
}

function getContractAlertThreshold(statusKaryawan?: string): number {
  const s = String(statusKaryawan || "").toLowerCase();
  if (s.includes("pkwt")) return 60; // PKWT: alert 2 bulan (60 hari)
  if (s.includes("daily")) return 30; // DW: alert 1 bulan (30 hari)
  return 30;
}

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
  Level_Jabatan?: string;
  PIN_Login: string;
  Role: string;
  Sisa_Cuti_Tahunan: number;
  Sisa_DP: number;
  Sisa_Extra_Off?: number;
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
  Link_Surat_Sakit?: string;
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

function formatMonthYearID(dateStr?: string) {
  const d = dateStr ? new Date(dateStr) : new Date();
  if (isNaN(d.getTime())) return "";
  return d.toLocaleDateString("id-ID", {
    month: "long",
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

function isHRRole(role?: string) {
  const r = String(role || "").toUpperCase();
  return r === "HR" || r === "HR_MANAGER" || r === "HR_ADMIN";
}

function isHRAdminRole(role?: string) {
  return String(role || "").toUpperCase() === "HR_ADMIN";
}

function getRoleBadgeLabel(role?: string) {
  const r = String(role || "STAFF").toUpperCase();
  if (r === "HR_ADMIN") return "HR ADMIN";
  if (r === "HR" || r === "HR_MANAGER") return "HR MANAGER";
  if (r === "GM") return "GENERAL MANAGER";
  if (r === "HOD") return "HOD / MANAGER";
  return "STAFF";
}

function escapeHTML(val: unknown) {
  return String(val ?? "-")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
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
          <ShieldCheck className="w-3.5 h-3.5" /> Menunggu Approval HR Manager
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
        <span className="inline-flex items-center gap-1 bg-[#FBF6EC] text-[#8C6A2B] border border-[#E6D3A7] px-2.5 py-1 rounded-full text-xs font-bold">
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

  const [hrWorkspaceMode, setHrWorkspaceMode] = useState<"admin" | "personal">(
    "admin"
  );

  const [karyawanList, setKaryawanList] = useState<Karyawan[]>([]);
  const [pengajuanList, setPengajuanList] = useState<PengajuanCuti[]>([]);
  const [teamApprovalList, setTeamApprovalList] = useState<PengajuanCuti[]>([]);
  const [logList, setLogList] = useState<LogSaldo[]>([]);
  const [dpDetails, setDpDetails] = useState<DPBatch[]>([]);

  const [activeTab, setActiveTab] = useState<string>("karyawan");
  const [filterDept, setFilterDept] = useState("Semua");
  const [filterStatusAktif, setFilterStatusAktif] = useState("Aktif");
  const [filterContractType, setFilterContractType] = useState("Semua");
  const [searchQuery, setSearchQuery] = useState("");

  const [showKaryawanModal, setShowKaryawanModal] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [fotoPreview, setFotoPreview] = useState<string>("");
  const [showPinModal, setShowPinModal] = useState(false);

  // State Modal Ganti PIN Mandiri (Staff / HOD / GM / HR Admin / HR Manager)
  const [showChangePinModal, setShowChangePinModal] = useState(false);
  const [showOldPin, setShowOldPin] = useState(false);
  const [showNewPin, setShowNewPin] = useState(false);
  const [showConfirmPin, setShowConfirmPin] = useState(false);
  const [changePinForm, setChangePinForm] = useState({
    old_pin: "",
    new_pin: "",
    confirm_pin: "",
  });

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
    Level_Jabatan: "7",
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
    Alasan: "",
    suratSakitBase64: "",
    suratSakitName: "",
  });

  const userRole = String(user?.Role || "STAFF").toUpperCase();
  const isHR = isHRRole(userRole);
  const isHRAdmin = isHRAdminRole(userRole);
  const isHRManager = isHR && !isHRAdmin;
  const isHODorGM = userRole === "HOD" || userRole === "GM";
  const isHRAdminView = isHR && hrWorkspaceMode === "admin";

  // Pemanggilan aman melalui Next.js Server API Route (/api/hris)
  const callGAS = async (payload: Record<string, unknown>) => {
    const res = await fetch("/api/hris", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    const json = await res.json();
    if (!res.ok && !json.message) {
      throw new Error("Gagal berkomunikasi dengan server HRIS.");
    }
    return json;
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
        id_karyawan: String(empId).trim(),
        role: role,
      });
      if (json.success) {
        setUser(json.currentUser);
        if (isHRRole(json.currentUser.Role)) {
          setKaryawanList(json.karyawan || []);
          setPengajuanList(json.pengajuan || []);
          setLogList(json.logs || []);
          setDpDetails(json.dpDetails || []);
        } else {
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
    if (loading) return;
    setErrorMsg("");
    setLoading(true);
    try {
      const cleanLoginId = String(loginId).trim();
      const json = await callGAS({
        action: "login",
        id_karyawan: cleanLoginId,
        pin: String(loginPin).trim(),
      });
      if (json.success) {
        const r = String(json.user.Role || "STAFF").toUpperCase();
        setUser(json.user);
        if (isHRRole(r)) {
          setHrWorkspaceMode("admin");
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
          : "Koneksi ke server HRIS gagal.";
      setErrorMsg(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await callGAS({ action: "logout" });
    } catch {
      // tetap lanjut bersihkan sesi UI lokal
    } finally {
      setUser(null);
      setLoginPin("");
    }
  };

  const handleChangePin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || loading) return;

    const oldPin = changePinForm.old_pin.trim();
    const newPin = changePinForm.new_pin.trim();
    const confirmPin = changePinForm.confirm_pin.trim();

    if (!/^\d{6}$/.test(newPin)) {
      alert("PIN Baru harus terdiri dari tepat 6 digit angka.");
      return;
    }

    if (newPin !== confirmPin) {
      alert("Konfirmasi PIN Baru tidak cocok dengan PIN Baru.");
      return;
    }

    if (oldPin === newPin) {
      alert("PIN Baru tidak boleh sama dengan PIN Lama.");
      return;
    }

    setLoading(true);
    try {
      const json = await callGAS({
        action: "changePin",
        id_karyawan: String(user.ID_Karyawan).trim(),
        requester_id: String(user.ID_Karyawan).trim(),
        old_pin: oldPin,
        new_pin: newPin,
      });

      alert(json.message || "Proses ganti PIN selesai.");
      if (json.success) {
        setShowChangePinModal(false);
        setChangePinForm({ old_pin: "", new_pin: "", confirm_pin: "" });
        setShowOldPin(false);
        setShowNewPin(false);
        setShowConfirmPin(false);
      }
    } catch (err) {
      alert(err instanceof Error ? err.message : "Gagal mengganti PIN.");
    } finally {
      setLoading(false);
    }
  };

  const handleSwitchHRMode = (mode: "admin" | "personal") => {
    setHrWorkspaceMode(mode);
    if (mode === "admin") {
      setActiveTab("karyawan");
    } else {
      setActiveTab("pengajuan");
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

  const handleSuratSakitUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      alert("Ukuran file surat sakit maksimal 5 MB.");
      e.target.value = "";
      return;
    }
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64 = reader.result as string;
      setFormCuti((prev) => ({
        ...prev,
        suratSakitBase64: base64,
        suratSakitName: file.name,
      }));
    };
    reader.readAsDataURL(file);
  };

  const handleSaveKaryawan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || loading) return;
    setLoading(true);
    try {
      const json = await callGAS({
        action: "saveKaryawan",
        requester_id: String(user.ID_Karyawan).trim(),
        data: {
          ...formKaryawan,
          ID_Karyawan: String(formKaryawan.ID_Karyawan).trim(),
          isEdit: isEditMode,
        },
      });

      alert(json.message || "Data karyawan berhasil disimpan!");
      if (json.success) {
        setShowKaryawanModal(false);
        await fetchDashboard(user.ID_Karyawan, user.Role);
      }
    } catch (err) {
      alert(
        err instanceof Error ? err.message : "Gagal menyimpan data karyawan."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteKaryawan = async (emp: Karyawan) => {
    if (!user || loading) return;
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
      if (json.success) await fetchDashboard(user.ID_Karyawan, user.Role);
    } catch (err) {
      alert(err instanceof Error ? err.message : "Gagal menghapus data.");
    } finally {
      setLoading(false);
    }
  };

  const handleTriggerDailyHRReport = async () => {
    if (!user || loading) return;
    setLoading(true);
    try {
      const json = await callGAS({
        action: "triggerDailyHRReport",
        requester_id: user.ID_Karyawan,
      });
      alert(json.message);
    } catch (err) {
      alert(
        err instanceof Error ? err.message : "Gagal mengirim report harian HR."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleExportAuditExcel = () => {
    const headers = [
      "ID Karyawan",
      "Nama Lengkap",
      "NIK KTP",
      "Jenis Kelamin",
      "Tanggal Lahir",
      "Agama",
      "Status Pernikahan",
      "Jumlah Anak",
      "Departemen",
      "Jabatan",
      "Status Kerja",
      "Level / Grade",
      "Skema DP",
      "Tanggal Join",
      "Masa Kerja",
      "Tanggal Akhir Kontrak",
      "Status Aktif",
      "Tanggal Resign",
      "No. BPJS Kesehatan",
      "No. BPJS Ketenagakerjaan",
      "Sertifikat Khusus",
      "Expired Sertifikat",
      "Alamat Domisili",
      "Email",
      "No. HP Staff",
      "No. HP Darurat",
      "Ukuran Seragam",
      "Sisa Cuti Tahunan (Hari)",
      "Sisa Saldo DP (Hari)",
    ];

    const tableHeaderHtml = headers
      .map(
        (h) =>
          `<th style="background-color:#00215B;color:#ffffff;font-weight:bold;border:1px solid #cbd5e1;padding:8px 10px;white-space:nowrap;">${escapeHTML(
            h
          )}</th>`
      )
      .join("");

    const tableRowsHtml = karyawanList
      .map((k, idx) => {
        const bg = idx % 2 === 0 ? "#ffffff" : "#f8fafc";
        const textStyle = `style="border:1px solid #cbd5e1;padding:6px 8px;background-color:${bg};mso-number-format:'\\@';white-space:nowrap;"`;
        const numStyle = `style="border:1px solid #cbd5e1;padding:6px 8px;background-color:${bg};text-align:center;font-weight:bold;"`;

        return `<tr>
          <td ${textStyle}>${escapeHTML(k.ID_Karyawan)}</td>
          <td ${textStyle}>${escapeHTML(k.Nama_Lengkap)}</td>
          <td ${textStyle}>${escapeHTML(k.NIK_KTP)}</td>
          <td ${textStyle}>${escapeHTML(k.Jenis_Kelamin || "-")}</td>
          <td ${textStyle}>${escapeHTML(k.Tanggal_Lahir || "-")}</td>
          <td ${textStyle}>${escapeHTML(k.Agama || "-")}</td>
          <td ${textStyle}>${escapeHTML(k.Status_Pernikahan || "-")}</td>
          <td ${numStyle}>${Number(k.Jumlah_Anak ?? 0)}</td>
          <td ${textStyle}>${escapeHTML(k.Departemen)}</td>
          <td ${textStyle}>${escapeHTML(k.Jabatan)}</td>
          <td ${textStyle}>${escapeHTML(k.Status_Karyawan)}</td>
          <td ${numStyle}>Level ${escapeHTML(k.Level_Jabatan || "7")}</td>
          <td ${textStyle}>${escapeHTML(getDPLevelDesc(k.Level_Jabatan))}</td>
          <td ${textStyle}>${escapeHTML(k.Tanggal_Join || "-")}</td>
          <td ${textStyle}>${escapeHTML(
          getMasaKerjaDetail(k.Tanggal_Join)
        )}</td>
          <td ${textStyle}>${escapeHTML(k.Tanggal_Akhir_Kontrak || "-")}</td>
          <td ${textStyle}>${escapeHTML(k.Status_Aktif || "Aktif")}</td>
          <td ${textStyle}>${escapeHTML(k.Tanggal_Resign || "-")}</td>
          <td ${textStyle}>${escapeHTML(k.No_BPJS_Kesehatan || "-")}</td>
          <td ${textStyle}>${escapeHTML(
          k.No_BPJS_Ketenagakerjaan || "-"
        )}</td>
          <td ${textStyle}>${escapeHTML(k.Sertifikat_Khusus || "-")}</td>
          <td ${textStyle}>${escapeHTML(k.Expired_Sertifikat || "-")}</td>
          <td ${textStyle}>${escapeHTML(k.Alamat_Domisili || "-")}</td>
          <td ${textStyle}>${escapeHTML(k.Email || "-")}</td>
          <td ${textStyle}>${escapeHTML(k.No_HP_Staff || "-")}</td>
          <td ${textStyle}>${escapeHTML(k.No_HP_Darurat || "-")}</td>
          <td ${textStyle}>${escapeHTML(k.Ukuran_Seragam || "-")}</td>
          <td ${numStyle}>${Number(k.Sisa_Cuti_Tahunan || 0)}</td>
          <td ${numStyle}>${Number(k.Sisa_DP || 0)}</td>
        </tr>`;
      })
      .join("");

    const excelHtml = `
      <html xmlns:o="urn:schemas-microsoft-com:office:office"
            xmlns:x="urn:schemas-microsoft-com:office:excel"
            xmlns="http://www.w3.org/TR/REC-html40">
      <head><meta charset="utf-8" /></head>
      <body style="font-family:Calibri,Arial,sans-serif;font-size:11pt;">
        <table>
          <tr>
            <td colspan="10" style="font-size:14pt;font-weight:bold;color:#00215B;padding:6px 0;">
              LAPORAN DATABASE KARYAWAN &amp; SALDO CUTI - ASTON TANJUNGPINANG
            </td>
          </tr>
          <tr>
            <td colspan="10" style="font-size:10pt;color:#475569;padding-bottom:10px;">
              Tanggal Export: ${escapeHTML(
                formatDateID(getTodayStr())
              )} | Total Data: ${karyawanList.length} Karyawan
            </td>
          </tr>
        </table>
        <table style="border-collapse:collapse;">
          <thead><tr>${tableHeaderHtml}</tr></thead>
          <tbody>${tableRowsHtml}</tbody>
        </table>
      </body>
      </html>
    `;

    const blob = new Blob(["\uFEFF" + excelHtml], {
      type: "application/vnd.ms-excel;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `Database_Karyawan_Audit_Aston_Tanjungpinang_${getTodayStr()}.xls`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleExportContractReportExcel = (rows: Karyawan[]) => {
    const headers = [
      "ID Karyawan",
      "Nama Lengkap",
      "Departemen",
      "Jabatan",
      "Status Kerja (DW/PKWT)",
      "Tanggal Join",
      "Tanggal Berakhir Kontrak",
      "Sisa Hari / Status",
      "No. HP Staff",
      "Email",
    ];

    const headerHtml = headers
      .map(
        (h) =>
          `<th style="background-color:#00215B;color:#ffffff;font-weight:bold;border:1px solid #cbd5e1;padding:8px 10px;">${escapeHTML(
            h
          )}</th>`
      )
      .join("");

    const rowsHtml = rows
      .map((k) => {
        const dKontrak = getDaysUntil(k.Tanggal_Akhir_Kontrak);
        const statusKeterangan =
          dKontrak === null
            ? "-"
            : dKontrak < 0
            ? `SUDAH BERAKHIR (${Math.abs(dKontrak)} hari lalu)`
            : dKontrak === 0
            ? "BERAKHIR HARI INI"
            : `Akan Berakhir dalam ${dKontrak} Hari`;
        const cellStyle = `style="border:1px solid #cbd5e1;padding:6px 8px;mso-number-format:'\\@';"`;

        return `<tr>
          <td ${cellStyle}>${escapeHTML(k.ID_Karyawan)}</td>
          <td ${cellStyle}>${escapeHTML(k.Nama_Lengkap)}</td>
          <td ${cellStyle}>${escapeHTML(k.Departemen)}</td>
          <td ${cellStyle}>${escapeHTML(k.Jabatan)}</td>
          <td ${cellStyle}>${escapeHTML(k.Status_Karyawan)}</td>
          <td ${cellStyle}>${escapeHTML(k.Tanggal_Join || "-")}</td>
          <td ${cellStyle}>${escapeHTML(k.Tanggal_Akhir_Kontrak || "-")}</td>
          <td ${cellStyle}>${escapeHTML(statusKeterangan)}</td>
          <td ${cellStyle}>${escapeHTML(k.No_HP_Staff || "-")}</td>
          <td ${cellStyle}>${escapeHTML(k.Email || "-")}</td>
        </tr>`;
      })
      .join("");

    const excelHtml = `
      <html xmlns:o="urn:schemas-microsoft-com:office:office"
            xmlns:x="urn:schemas-microsoft-com:office:excel"
            xmlns="http://www.w3.org/TR/REC-html40">
      <head><meta charset="utf-8" /></head>
      <body style="font-family:Calibri,Arial,sans-serif;font-size:11pt;">
        <h3 style="color:#00215B;">REPORT MONITORING KONTRAK DW & PKWT BERAKHIR - ASTON TANJUNGPINANG</h3>
        <p>Tanggal Cetak: ${escapeHTML(formatDateID(getTodayStr()))}</p>
        <table style="border-collapse:collapse;">
          <thead><tr>${headerHtml}</tr></thead>
          <tbody>${rowsHtml}</tbody>
        </table>
      </body>
      </html>
    `;

    const blob = new Blob(["\uFEFF" + excelHtml], {
      type: "application/vnd.ms-excel;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `Report_Kontrak_DW_PKWT_Aston_Tanjungpinang_${getTodayStr()}.xls`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleAjukanCuti = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || loading) return;

    if (
      formCuti.Jenis_Cuti === "Day Off Payment (DP)" &&
      Number(user.Sisa_DP || 0) <= 0
    ) {
      alert("Saldo DP Anda 0 hari sehingga tidak dapat mengajukan cuti DP.");
      return;
    }

    const userDPMult = getDPMultiplier(user.Level_Jabatan);
    if (
      formCuti.Jenis_Cuti === "Klaim Saldo DP (Masuk Hari Libur)" &&
      userDPMult === 0
    ) {
      alert(
        "Level " +
          (user.Level_Jabatan || "2") +
          " (HOD/Executive) tidak berhak mendapatkan hak Klaim Saldo DP."
      );
      return;
    }

    if (formCuti.Jenis_Cuti === "Cuti Sakit" && !formCuti.suratSakitBase64) {
      alert("Wajib mengunggah foto / file Surat Keterangan Sakit dari dokter.");
      return;
    }

    if (
      formCuti.Jenis_Cuti === "Extra Off" &&
      !isOperationalDept(user.Departemen)
    ) {
      alert(
        "Pengajuan Extra Off hanya berlaku untuk tim operasional (Front Office, F&B Service, F&B Product, Engineering, dan Housekeeping)."
      );
      return;
    }

    setLoading(true);
    try {
      const json = await callGAS({
        action: "ajukanCuti",
        data: {
          ID_Karyawan: String(user.ID_Karyawan).trim(),
          PIC_Pengganti: "-",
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
          Alasan: "",
          suratSakitBase64: "",
          suratSakitName: "",
        });
        await fetchDashboard(user.ID_Karyawan, user.Role);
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
    if (!user || loading) return;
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
      if (json.success) {
        await fetchDashboard(user.ID_Karyawan, user.Role);
      }
    } catch (err) {
      alert(err instanceof Error ? err.message : "Gagal memproses persetujuan.");
    } finally {
      setLoading(false);
    }
  };

  const handleAdjustSaldo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !adjustTarget || loading) return;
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
        await fetchDashboard(user.ID_Karyawan, user.Role);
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
      <div className="min-h-screen bg-gradient-to-br from-[#001233] via-[#00215B] to-[#00338D] flex items-center justify-center p-4">
        <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full overflow-hidden border border-slate-100">
          <div className="bg-[#00215B] p-8 text-center">
            <div className="w-16 h-16 bg-[#D4AF37]/15 border border-[#D4AF37]/40 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Building2 className="w-8 h-8 text-[#D4AF37]" />
            </div>
            <h1 className="text-2xl font-bold text-white tracking-tight">
              ASTON TANJUNGPINANG
            </h1>
            <p className="text-[#E5C76B] text-xs uppercase tracking-widest mt-1 font-semibold">
              HRIS Management Portal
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
                placeholder="Contoh: 00075 atau 0003"
                value={loginId}
                onChange={(e) => setLoginId(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-slate-300 focus:ring-2 focus:ring-[#00215B] focus:border-[#00215B] outline-none text-slate-800 font-semibold"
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
                className="w-full px-4 py-3 rounded-xl border border-slate-300 focus:ring-2 focus:ring-[#00215B] focus:border-[#00215B] outline-none text-slate-800 tracking-widest font-bold"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#00215B] hover:bg-[#001740] disabled:bg-slate-400 text-white font-bold py-3.5 rounded-xl shadow-lg shadow-[#00215B]/30 transition flex items-center justify-center gap-2"
            >
              {loading ? (
                <RefreshCw className="w-5 h-5 animate-spin" />
              ) : (
                <ShieldCheck className="w-5 h-5 text-emerald-400" />
              )}
              {loading ? "Memverifikasi..." : "Masuk ke Portal HRIS"}
            </button>
          </form>
        </div>
      </div>
    );
  }

  // =========================================================================
  // FILTER DATA & PERHITUNGAN SALDO REAL-TIME
  // =========================================================================
  const myPersonalDP = dpDetails.filter(
    (d) => String(d.ID_Karyawan).trim() === String(user.ID_Karyawan).trim()
  );

  const myDPOnlyBatches = myPersonalDP.filter(
    (d) => !String(d.ID_DP || "").startsWith("EO-")
  );
  const myEOOnlyBatches = myPersonalDP.filter((d) =>
    String(d.ID_DP || "").startsWith("EO-")
  );

  const saldoCutiSaya = Number(user.Sisa_Cuti_Tahunan || 0);
  const saldoDPSaya =
    myDPOnlyBatches.length > 0
      ? myDPOnlyBatches.reduce((sum, d) => sum + Number(d.Sisa_Aktif || 0), 0)
      : Number(user.Sisa_DP || 0);
  const saldoEOSaya = myEOOnlyBatches.reduce(
    (sum, d) => sum + Number(d.Sisa_Aktif || 0),
    0
  );
  const userLevelStr = String(user.Level_Jabatan || "7");
  const userDPMultiplier = getDPMultiplier(userLevelStr);

  const isJenisDP = formCuti.Jenis_Cuti === "Day Off Payment (DP)";
  const isJenisCutiTahunan = formCuti.Jenis_Cuti === "Cuti Tahunan";
  const isJenisKlaimDP =
    formCuti.Jenis_Cuti === "Klaim Saldo DP (Masuk Hari Libur)";
  const isJenisSakit = formCuti.Jenis_Cuti === "Cuti Sakit";
  const isJenisExtraOff = formCuti.Jenis_Cuti === "Extra Off";
  const isJenisPakaiEO = formCuti.Jenis_Cuti === "Pemakaian Extra Off (EO)";
  const canUseExtraOff = isOperationalDept(user.Departemen);

  const dpDidapatEstimasi = Number(formCuti.Jumlah_Hari || 0) * userDPMultiplier;

  const saldoTersediaSaatIni = isJenisCutiTahunan
    ? saldoCutiSaya
    : isJenisExtraOff || isJenisPakaiEO
    ? saldoEOSaya
    : saldoDPSaya;

  const estimasiSisaJikaDisetujui = isJenisKlaimDP
    ? saldoTersediaSaatIni + dpDidapatEstimasi
    : isJenisExtraOff
    ? saldoTersediaSaatIni + Number(formCuti.Jumlah_Hari || 0)
    : isJenisSakit
    ? saldoTersediaSaatIni
    : saldoTersediaSaatIni - Number(formCuti.Jumlah_Hari || 0);

  const isSaldoKurang =
    (isJenisCutiTahunan || isJenisDP || isJenisPakaiEO) &&
    estimasiSisaJikaDisetujui < 0;

  const periodePengajuanLabel = formatMonthYearID(formCuti.Tanggal_Mulai);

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
    const threshold = getContractAlertThreshold(k.Status_Karyawan);
    const matchAlert =
      (dKontrak !== null && dKontrak <= threshold) ||
      (dCert !== null && dCert <= 30);
    if (!matchAlert) return false;
    if (filterContractType === "DW") {
      return String(k.Status_Karyawan || "").toLowerCase().includes("daily");
    }
    if (filterContractType === "PKWT") {
      return String(k.Status_Karyawan || "").toLowerCase().includes("pkwt");
    }
    return true;
  });

  const dwExpiredCount = karyawanList.filter((k) => {
    if (String(k.Status_Aktif || "Aktif") === "Resign") return false;
    if (!String(k.Status_Karyawan || "").toLowerCase().includes("daily"))
      return false;
    const dKontrak = getDaysUntil(k.Tanggal_Akhir_Kontrak);
    return dKontrak !== null && dKontrak <= 30;
  }).length;

  const pendingHRCount = pengajuanList.filter(
    (p) => p.Status === "Pending HR"
  ).length;
  const pendingTeamCount = teamApprovalList.filter(
    (p) => p.Status === "Pending HOD" || p.Status === "Pending GM"
  ).length;

  const myPersonalPengajuan = pengajuanList.filter(
    (p) => String(p.ID_Karyawan).trim() === String(user.ID_Karyawan).trim()
  );
  const myPersonalLogs = logList.filter(
    (l) => String(l.ID_Karyawan).trim() === String(user.ID_Karyawan).trim()
  );


  const statusNextApprover = isHRAdmin
    ? "HR Manager (Final Approval)"
    : isHRManager || userRole === "HOD"
    ? "General Manager (GM) → HR Manager"
    : userRole === "GM"
    ? "HR Manager"
    : "HOD Departemen → HR Manager";

  return (
    <div className="min-h-screen bg-slate-100 text-slate-800 pb-12">
      {/* TOP NAVBAR */}
      <header className="bg-[#00215B] text-white sticky top-0 z-30 shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-[#D4AF37] rounded-xl flex items-center justify-center text-[#00215B] font-bold shadow">
              <Building2 className="w-6 h-6" />
            </div>
            <div>
              <h1 className="font-bold text-base sm:text-lg leading-tight">
                HOTEL HRIS PORTAL
              </h1>
              <p className="text-xs text-emerald-400 font-medium flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                {isHR
                  ? `${user.Nama_Lengkap} (${getRoleBadgeLabel(user.Role)} • ${
                      hrWorkspaceMode === "admin"
                        ? "Mode Admin HR"
                        : "Mode Portal Pribadi"
                    })`
                  : `${user.Nama_Lengkap} (${getRoleBadgeLabel(user.Role)})`}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-2.5">
            {isHR && (
              <div className="bg-[#001740] p-1 rounded-xl flex items-center border border-white/15">
                <button
                  onClick={() => handleSwitchHRMode("admin")}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                    hrWorkspaceMode === "admin"
                      ? "bg-[#D4AF37] text-[#00215B] shadow"
                      : "text-slate-200 hover:text-white"
                  }`}
                >
                  <UserCog className="w-3.5 h-3.5" /> Admin HR
                </button>
                <button
                  onClick={() => handleSwitchHRMode("personal")}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                    hrWorkspaceMode === "personal"
                      ? "bg-[#D4AF37] text-[#00215B] shadow"
                      : "text-slate-200 hover:text-white"
                  }`}
                >
                  <User className="w-3.5 h-3.5" /> Cuti / DP Saya
                </button>
              </div>
            )}

            <button
              onClick={() => {
                setChangePinForm({ old_pin: "", new_pin: "", confirm_pin: "" });
                setShowOldPin(false);
                setShowNewPin(false);
                setShowConfirmPin(false);
                setShowChangePinModal(true);
              }}
              className="flex items-center gap-1.5 bg-[#001740] hover:bg-white/10 text-slate-100 border border-white/15 px-3 py-2 rounded-xl text-xs font-bold transition"
              title="Ganti PIN Login"
            >
              <KeyRound className="w-3.5 h-3.5 text-[#D4AF37]" />
              <span className="hidden sm:inline">Ganti PIN</span>
            </button>

            <button
              disabled={loading}
              onClick={() => fetchDashboard(user.ID_Karyawan, user.Role)}
              className="p-2 rounded-xl bg-[#001740] hover:bg-white/10 text-slate-200 transition"
              title="Refresh Data"
            >
              <RefreshCw
                className={`w-4 h-4 ${loading ? "animate-spin" : ""}`}
              />
            </button>
            <button
              onClick={handleLogout}
              className="flex items-center gap-1.5 bg-[#001740] hover:bg-rose-600 text-white px-3.5 py-2 rounded-xl text-xs font-bold transition"
            >
              <LogOut className="w-4 h-4" /> Keluar
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 mt-6 space-y-6">
        {/* RINGKASAN METRIK ATAS */}
        {isHRAdminView ? (
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200/80">
              <p className="text-xs font-bold text-slate-400 uppercase">
                Karyawan Aktif Hotel
              </p>
              <p className="text-2xl font-black text-[#00215B] mt-1">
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
                Siap Approval HR Manager
              </p>
              <p className="text-2xl font-black text-[#00215B] mt-1">
                {pendingHRCount}
              </p>
            </div>

            <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200/80">
              <p className="text-xs font-bold text-slate-400 uppercase">
                Kontrak DW Habis / ≤30 Hr
              </p>
              <p
                className={`text-2xl font-black mt-1 ${
                  dwExpiredCount > 0 ? "text-rose-600" : "text-emerald-600"
                }`}
              >
                {dwExpiredCount} DW
              </p>
            </div>

            <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200/80">
              <p className="text-xs font-bold text-slate-400 uppercase">
                Total Alert Kontrak / Cert
              </p>
              <p
                className={`text-2xl font-black mt-1 ${
                  expiryAlerts.length > 0 ? "text-[#9E7B3A]" : "text-emerald-600"
                }`}
              >
                {expiryAlerts.length} Staf
              </p>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-stretch">
            <div className="md:col-span-5 bg-white p-5 rounded-2xl shadow-sm border border-slate-200/80 flex items-center gap-4">
              {user.Link_Foto ? (
                <img
                  src={getDirectDriveImageUrl(user.Link_Foto)}
                  alt={user.Nama_Lengkap}
                  className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl object-cover object-top border-2 border-[#D4AF37]/70 shadow-sm shrink-0"
                />
              ) : (
                <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl bg-[#00215B] text-[#D4AF37] font-bold text-2xl flex items-center justify-center shrink-0">
                  {getInitials(user.Nama_Lengkap)}
                </div>
              )}
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="inline-block text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-md bg-[#00215B]/10 text-[#00215B]">
                    {getRoleBadgeLabel(user.Role)}
                  </span>
                  <span className="inline-block text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-md bg-[#D4AF37]/20 text-[#8C6A2B] border border-[#D4AF37]/40">
                    Level {userLevelStr}
                  </span>
                </div>
                <h2 className="font-bold text-xl text-slate-900 mt-1 truncate">
                  {user.Nama_Lengkap}
                </h2>
                <p className="text-xs font-medium text-slate-500 mt-0.5">
                  {user.Departemen} • {user.Jabatan || "-"}
                </p>
                <p className="text-xs text-[#00215B] font-semibold mt-1.5 bg-[#00215B]/5 inline-block px-2.5 py-1 rounded-lg border border-[#00215B]/15">
                  Masa Kerja: {getMasaKerjaDetail(user.Tanggal_Join)}
                </p>
              </div>
            </div>

            <div className="md:col-span-2 bg-white p-4 rounded-2xl shadow-sm border border-slate-200/80 flex flex-col justify-center">
              <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wide">
                Sisa Cuti
              </p>
              <div className="flex items-baseline gap-1.5 mt-1">
                <span className="text-2xl font-black text-emerald-600">
                  {saldoCutiSaya.toFixed(2)}
                </span>
                <span className="text-xs font-semibold text-slate-500">
                  Hari
                </span>
              </div>
              <p className="text-[11px] text-slate-400 mt-1 truncate">
                Status: {user.Status_Karyawan || "-"}
              </p>
            </div>

            <div className="md:col-span-2 bg-white p-4 rounded-2xl shadow-sm border border-slate-200/80 flex flex-col justify-center">
              <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wide">
                Saldo DP
              </p>
              <div className="flex items-baseline gap-1.5 mt-1">
                <span className="text-2xl font-black text-[#00215B]">
                  {saldoDPSaya.toFixed(2)}
                </span>
                <span className="text-xs font-semibold text-slate-500">
                  Hr
                </span>
              </div>
              <p className="text-[10px] text-slate-400 mt-1 leading-snug">
                Aktif 2 bln
              </p>
            </div>

            <div className="md:col-span-3 bg-white p-4 rounded-2xl shadow-sm border border-blue-200/80 flex flex-col justify-center">
              <p className="text-[11px] font-bold text-blue-600 uppercase tracking-wide">
                Saldo Extra Off (EO)
              </p>
              <div className="flex items-baseline gap-1.5 mt-1">
                <span className="text-2xl font-black text-blue-700">
                  {saldoEOSaya.toFixed(2)}
                </span>
                <span className="text-xs font-semibold text-slate-500">
                  Hari
                </span>
              </div>
              <p className="text-[10px] text-slate-400 mt-1 leading-snug">
                Aktif 1 bln (Tim Operasional)
              </p>
            </div>
          </div>
        )}

        {/* NAVIGATION TABS */}
        {isHRAdminView ? (
          <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
            <button
              onClick={() => setActiveTab("karyawan")}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 transition ${
                activeTab === "karyawan"
                  ? "bg-[#00215B] text-white shadow"
                  : "bg-white text-slate-600 hover:bg-slate-50"
              }`}
            >
              <Users className="w-4 h-4" /> Database Karyawan
            </button>

            <button
              onClick={() => setActiveTab("approval")}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 transition ${
                activeTab === "approval"
                  ? "bg-[#00215B] text-white shadow"
                  : "bg-white text-slate-600 hover:bg-slate-50"
              }`}
            >
              <UserCheck className="w-4 h-4" />{" "}
              {isHRAdmin
                ? "Monitoring Pengajuan Cuti"
                : "Approval Final HR Manager"}
              {pendingHRCount > 0 && (
                <span className="bg-[#D4AF37] text-[#00215B] px-2 py-0.5 rounded-full text-[10px] font-black">
                  {pendingHRCount}
                </span>
              )}
            </button>

            <button
              onClick={() => setActiveTab("audit_alerts")}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 transition ${
                activeTab === "audit_alerts"
                  ? "bg-[#00215B] text-white shadow"
                  : "bg-white text-slate-600 hover:bg-slate-50"
              }`}
            >
              <AlertTriangle className="w-4 h-4 text-rose-500" /> Report Kontrak
              DW / PKWT & Alert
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
                  ? "bg-[#00215B] text-white shadow"
                  : "bg-white text-slate-600 hover:bg-slate-50"
              }`}
            >
              <Sparkles className="w-4 h-4" /> Monitoring Expired DP (2 Bln)
            </button>

            <button
              onClick={() => setActiveTab("logs")}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 transition ${
                activeTab === "logs"
                  ? "bg-[#00215B] text-white shadow"
                  : "bg-white text-slate-600 hover:bg-slate-50"
              }`}
            >
              <History className="w-4 h-4" /> Log Mutasi Cuti/DP
            </button>
          </div>
        ) : (
          <div className="flex flex-wrap justify-center gap-2 border-b border-slate-200 pb-3">
            {isHODorGM && (
              <button
                onClick={() => setActiveTab("team_approval")}
                className={`px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 transition ${
                  activeTab === "team_approval"
                    ? "bg-[#00215B] text-white shadow"
                    : "bg-white text-slate-600 hover:bg-slate-50"
                }`}
              >
                <UserCheck className="w-4 h-4" />
                {userRole === "GM"
                  ? "Approval Cuti HOD / HR Manager"
                  : `Approval Tim (${user.Departemen})`}
                {pendingTeamCount > 0 && (
                  <span className="bg-[#D4AF37] text-[#00215B] px-2 py-0.5 rounded-full text-[10px] font-black">
                    {pendingTeamCount}
                  </span>
                )}
              </button>
            )}

            <button
              onClick={() => setActiveTab("pengajuan")}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 transition ${
                activeTab === "pengajuan"
                  ? "bg-[#00215B] text-white shadow"
                  : "bg-white text-slate-600 hover:bg-slate-50"
              }`}
            >
              <FilePlus2 className="w-4 h-4" /> Ajukan Cuti / DP
            </button>

            <button
              onClick={() => setActiveTab("riwayat")}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 transition ${
                activeTab === "riwayat"
                  ? "bg-[#00215B] text-white shadow"
                  : "bg-white text-slate-600 hover:bg-slate-50"
              }`}
            >
              <CalendarDays className="w-4 h-4" /> Riwayat Pengajuan Saya
            </button>

            <button
              onClick={() => setActiveTab("dp_saya")}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 transition ${
                activeTab === "dp_saya"
                  ? "bg-[#00215B] text-white shadow"
                  : "bg-white text-slate-600 hover:bg-slate-50"
              }`}
            >
              <History className="w-4 h-4" /> Rincian Saldo DP, EO & Mutasi
            </button>
          </div>
        )}

        {/* ================================================================= */}
        {/* KONTEN TAB HR 1: DATABASE KARYAWAN                                */}
        {/* ================================================================= */}
        {isHRAdminView && activeTab === "karyawan" && (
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
                  onClick={handleExportAuditExcel}
                  className="bg-emerald-700 hover:bg-emerald-800 text-white px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition shadow-sm"
                  title="Unduh Rekap Database Karyawan Format Excel (.xls)"
                >
                  <FileSpreadsheet className="w-4 h-4" /> Export Audit Excel
                </button>
                <button
                  onClick={() => {
                    setIsEditMode(false);
                    setFotoPreview("");
                    setShowPinModal(false);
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
                      Level_Jabatan: "7",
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
                  className="bg-[#00215B] hover:bg-[#001740] text-white px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition"
                >
                  <Plus className="w-4 h-4 text-[#D4AF37]" /> Tambah Karyawan Baru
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
                    const empRoleUpper = String(emp.Role || "STAFF").toUpperCase();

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
                              <div className="w-10 h-10 rounded-full bg-[#00215B] text-[#D4AF37] font-bold flex items-center justify-center">
                                {getInitials(emp.Nama_Lengkap)}
                              </div>
                            )}
                            <div>
                              <div className="font-bold text-slate-900 flex flex-wrap items-center gap-1.5">
                                {emp.Nama_Lengkap}
                                <span
                                  className={`text-[10px] px-1.5 py-0.5 rounded font-bold ${
                                    empRoleUpper === "HR" ||
                                    empRoleUpper === "HR_MANAGER"
                                      ? "bg-rose-100 text-rose-700"
                                      : empRoleUpper === "HR_ADMIN"
                                      ? "bg-pink-100 text-pink-700"
                                      : empRoleUpper === "GM"
                                      ? "bg-purple-100 text-purple-700"
                                      : empRoleUpper === "HOD"
                                      ? "bg-[#00215B]/10 text-[#00215B]"
                                      : "bg-slate-100 text-slate-600"
                                  }`}
                                >
                                  {getRoleBadgeLabel(emp.Role)}
                                </span>
                                <span className="text-[10px] px-1.5 py-0.5 rounded font-bold bg-[#FBF6EC] text-[#8C6A2B] border border-[#E6D3A7]">
                                  Lvl {emp.Level_Jabatan || "7"}
                                </span>
                                {isResign && (
                                  <span className="text-[10px] px-1.5 py-0.5 rounded font-bold bg-rose-600 text-white">
                                    RESIGN
                                  </span>
                                )}
                              </div>
                              <p className="text-[11px] text-slate-500">
                                ID: <strong>{emp.ID_Karyawan}</strong>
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
                          <p className="text-[11px] text-[#00215B] font-medium">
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
                            Email: <strong>{emp.Email || "-"}</strong>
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
                            Tgl Lahir: {formatDateID(emp.Tanggal_Lahir)} |{" "}
                            {emp.Agama} | Seragam: {emp.Ukuran_Seragam}
                          </p>
                        </td>

                        <td className="py-3.5 px-4 text-center">
                          <span className="inline-block bg-emerald-50 text-emerald-700 border border-emerald-200 font-black px-2.5 py-1 rounded-lg">
                            {Number(emp.Sisa_Cuti_Tahunan || 0)} Hari
                          </span>
                        </td>

                        <td className="py-3.5 px-4 text-center">
                          <span className="inline-block bg-[#00215B]/5 text-[#00215B] border border-[#00215B]/20 font-black px-2.5 py-1 rounded-lg">
                            {Number(emp.Sisa_DP || 0)} Hari
                          </span>
                        </td>

                        <td className="py-3.5 px-4 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              disabled={loading}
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
                              className="px-2.5 py-1.5 rounded-lg bg-[#00215B]/10 hover:bg-[#00215B]/20 text-[#00215B] font-bold text-[11px]"
                              title="Tambah/Kurangi Saldo Manual"
                            >
                              + DP / Cuti
                            </button>
                            <button
                              disabled={loading}
                              onClick={() => {
                                setIsEditMode(true);
                                setShowPinModal(false);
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
                                  Level_Jabatan: String(emp.Level_Jabatan || "7"),
                                  PIN_Login: "", // Kosong karena di DB ter-hash SHA-256
                                  Role:
                                    emp.Role === "HR"
                                      ? "HR_MANAGER"
                                      : emp.Role || "STAFF",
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
                              disabled={loading}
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
        {/* KONTEN TAB HR: REPORT KONTRAK DW / PKWT & NOTIFIKASI HR MANAGER   */}
        {/* ================================================================= */}
        {isHRAdminView && activeTab === "audit_alerts" && (
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="p-5 border-b border-slate-200 flex flex-col xl:flex-row xl:items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-xl bg-rose-50 border border-rose-100 flex items-center justify-center shrink-0 mt-0.5">
                  <AlertTriangle className="w-5 h-5 text-rose-600" />
                </div>
                <div>
                  <h2 className="font-bold text-sm sm:text-base text-slate-900 leading-snug">
                    Report Monitoring Kontrak PKWT (≤ 60 Hr / 2 Bln), DW (≤ 30
                    Hr / 1 Bln) &amp; Sertifikat
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Reminder ulang tahun karyawan &amp; kontrak DW/PKWT berakhir
                    dikirim eksklusif ke email HR Manager.
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 shrink-0">
                <select
                  value={filterContractType}
                  onChange={(e) => setFilterContractType(e.target.value)}
                  className="px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold bg-white whitespace-nowrap"
                >
                  <option value="Semua">Semua Jenis Kontrak</option>
                  <option value="DW">Khusus Daily Worker (DW)</option>
                  <option value="PKWT">Khusus PKWT (Kontrak)</option>
                </select>

                <button
                  onClick={() => handleExportContractReportExcel(expiryAlerts)}
                  className="bg-emerald-700 hover:bg-emerald-800 text-white px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition whitespace-nowrap"
                >
                  <FileSpreadsheet className="w-4 h-4 shrink-0" /> Export
                  Report DW/PKWT
                </button>

                <button
                  onClick={handleTriggerDailyHRReport}
                  disabled={loading}
                  className="bg-[#00215B] hover:bg-[#001740] disabled:bg-slate-400 text-white px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition whitespace-nowrap"
                >
                  <Mail className="w-4 h-4 text-[#D4AF37] shrink-0" />{" "}
                  {loading
                    ? "Mengirim..."
                    : "Kirim Email Notif ke HR Manager"}
                </button>
              </div>
            </div>

            {expiryAlerts.length === 0 ? (
              <div className="p-10 text-center text-sm text-emerald-700 font-semibold">
                Seluruh masa kontrak DW/PKWT dan sertifikat karyawan aktif dalam
                kondisi aman (&gt; 30 hari).
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold text-slate-500 uppercase">
                      <th className="py-3.5 px-4">Karyawan</th>
                      <th className="py-3.5 px-4">Departemen & Status Kerja</th>
                      <th className="py-3.5 px-4">Status Kontrak</th>
                      <th className="py-3.5 px-4">Status Sertifikat Khusus</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs">
                    {expiryAlerts.map((emp) => {
                      const dKontrak = getDaysUntil(emp.Tanggal_Akhir_Kontrak);
                      const dCert = getDaysUntil(emp.Expired_Sertifikat);
                      const threshold = getContractAlertThreshold(
                        emp.Status_Karyawan
                      );

                      return (
                        <tr key={emp.ID_Karyawan} className="hover:bg-slate-50">
                          <td className="py-3.5 px-4 font-bold text-slate-900">
                            {emp.Nama_Lengkap} (ID: {emp.ID_Karyawan})
                          </td>
                          <td className="py-3.5 px-4">
                            {emp.Departemen} •{" "}
                            <span className="font-bold text-slate-700">
                              {emp.Status_Karyawan}
                            </span>
                          </td>
                          <td className="py-3.5 px-4">
                            {dKontrak !== null && dKontrak <= threshold ? (
                              <span className="inline-block bg-rose-100 text-rose-700 px-2.5 py-1 rounded-lg font-bold">
                                {dKontrak < 0
                                  ? `Berakhir (${Math.abs(dKontrak)} hr lalu)`
                                  : dKontrak === 0
                                  ? "Berakhir Hari Ini"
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
                              <span className="inline-block bg-[#FBF6EC] text-[#8C6A2B] border border-[#E6D3A7] px-2.5 py-1 rounded-lg font-bold">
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
        {/* KONTEN TAB HR 2: APPROVAL FINAL HR MANAGER & MONITORING           */}
        {/* ================================================================= */}
        {isHRAdminView && activeTab === "approval" && (
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="p-5 border-b border-slate-200">
              <h2 className="font-bold text-slate-900">
                {isHRAdmin
                  ? "Monitoring Pengajuan Cuti & DP (Eksekusi Final oleh HR Manager)"
                  : "Antrean Approval Final HR Manager & Monitoring Pengajuan"}
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                {isHRAdmin
                  ? "Anda login sebagai HR Admin. Persetujuan akhir & pemotongan/penambahan saldo dilakukan oleh HR Manager."
                  : "Pengajuan berstatus Pending HR (termasuk pengajuan dari HR Admin maupun staf yang telah di-approve HOD/GM) siap dieksekusi di sini."}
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
                    <th className="py-3.5 px-4 text-right">
                      Aksi HR Manager
                    </th>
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
                          {p.Link_Surat_Sakit && p.Link_Surat_Sakit !== "-" && (
                            <a
                              href={p.Link_Surat_Sakit}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 mt-1 text-[11px] font-bold text-rose-700 bg-rose-50 border border-rose-200 px-2 py-0.5 rounded-md hover:bg-rose-100"
                            >
                              Lihat Surat Sakit Dokter
                            </a>
                          )}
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
                              {p.Status === "Pending HR"
                                ? "Langsung ke HR Manager"
                                : "Menunggu HOD / GM"}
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
                            isHRManager ? (
                              <div className="inline-flex items-center gap-1.5">
                                <button
                                  disabled={loading}
                                  onClick={() =>
                                    handleProsesCuti(
                                      p.ID_Pengajuan,
                                      "Approved",
                                      p.Status === "Pending HR"
                                        ? "Approval Final HR Manager"
                                        : "Bypass Approval HR Manager"
                                    )
                                  }
                                  className="bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-400 text-white px-3 py-1.5 rounded-lg font-bold text-[11px]"
                                >
                                  {loading
                                    ? "Memproses..."
                                    : p.Status === "Pending HR"
                                    ? "Approve Final"
                                    : "Bypass Approve"}
                                </button>
                                <button
                                  disabled={loading}
                                  onClick={() =>
                                    handleProsesCuti(
                                      p.ID_Pengajuan,
                                      "Rejected",
                                      "Penolakan HR Manager"
                                    )
                                  }
                                  className="bg-rose-600 hover:bg-rose-700 disabled:bg-slate-400 text-white px-3 py-1.5 rounded-lg font-bold text-[11px]"
                                >
                                  {loading ? "..." : "Reject"}
                                </button>
                              </div>
                            ) : (
                              <span className="text-[11px] text-[#00215B] font-semibold">
                                Menunggu HR Manager
                              </span>
                            )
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
        {/* KONTEN TAB HR 3: MONITORING EXPIRED DP (2 BULAN)                  */}
        {/* ================================================================= */}
        {isHRAdminView && activeTab === "dp_monitor" && (
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="p-5 border-b border-slate-200">
              <h2 className="font-bold text-slate-900">
                Monitoring Masa Berlaku Saldo DP (FIFO 2 Bulan)
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Saldo DP otomatis hangus setelah melewati tanggal kedaluwarsa (2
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
                          <span className="bg-[#00215B]/10 text-[#00215B] px-2.5 py-1 rounded-lg font-black">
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
        {isHRAdminView && activeTab === "logs" && (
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
        {/* KONTEN TAB HOD / GM: APPROVAL TIM DEPARTEMEN / HOD & HR MANAGER   */}
        {/* ================================================================= */}
        {!isHRAdminView && isHODorGM && activeTab === "team_approval" && (
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="p-5 border-b border-slate-200">
              <h2 className="font-bold text-slate-900">
                {userRole === "GM"
                  ? "Persetujuan Cuti Para HOD / Department Head & HR Manager"
                  : `Persetujuan Cuti Staf Departemen ${user.Departemen}`}
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Setelah Anda klik <strong>Approve</strong>, pengajuan akan
                otomatis diteruskan ke email <strong>HR Manager</strong> untuk
                persetujuan akhir dan penyesuaian saldo.
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold text-slate-500 uppercase">
                    <th className="py-3.5 px-4">Nama Pemohon</th>
                    <th className="py-3.5 px-4">Jenis & Jadwal</th>
                    <th className="py-3.5 px-4">Status Saat Ini</th>
                    <th className="py-3.5 px-4 text-right">Keputusan Anda</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {teamApprovalList.length === 0 ? (
                    <tr>
                      <td
                        colSpan={4}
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
                            {p.Link_Surat_Sakit && p.Link_Surat_Sakit !== "-" && (
                              <a
                                href={p.Link_Surat_Sakit}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 mt-1 text-[11px] font-bold text-rose-700 bg-rose-50 border border-rose-200 px-2 py-0.5 rounded-md hover:bg-rose-100"
                              >
                                Lihat Surat Sakit Dokter
                              </a>
                            )}
                          </td>
                          <td className="py-3.5 px-4">
                            {renderStatusBadge(p.Status)}
                          </td>
                          <td className="py-3.5 px-4 text-right">
                            {canApprove ? (
                              <div className="inline-flex items-center gap-1.5">
                                <button
                                  disabled={loading}
                                  onClick={() =>
                                    handleProsesCuti(
                                      p.ID_Pengajuan,
                                      "Approved",
                                      userRole === "GM" ? "GM" : "HOD"
                                    )
                                  }
                                  className="bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-400 text-white px-3 py-1.5 rounded-lg font-bold text-[11px]"
                                >
                                  {loading
                                    ? "Memproses..."
                                    : "Approve → HR Manager"}
                                </button>
                                <button
                                  disabled={loading}
                                  onClick={() =>
                                    handleProsesCuti(
                                      p.ID_Pengajuan,
                                      "Rejected",
                                      userRole === "GM" ? "GM" : "HOD"
                                    )
                                  }
                                  className="bg-rose-600 hover:bg-rose-700 disabled:bg-slate-400 text-white px-3 py-1.5 rounded-lg font-bold text-[11px]"
                                >
                                  {loading ? "..." : "Reject"}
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
        {/* KONTEN PORTAL PRIBADI: FORM PENGAJUAN CUTI / DP                   */}
        {/* ================================================================= */}
        {!isHRAdminView && activeTab === "pengajuan" && (
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 sm:p-8 max-w-2xl mx-auto">
            <div className="text-center border-b border-slate-100 pb-4">
              <h2 className="font-bold text-lg text-slate-900">
                Formulir Pengajuan Cuti / Day Off Payment (DP)
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                Alur persetujuan pengajuan Anda:{" "}
                <span className="font-bold text-[#00215B]">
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
                    Cuti Tahunan (Sisa: {saldoCutiSaya.toFixed(2)} Hari)
                  </option>
                  <option
                    value="Day Off Payment (DP)"
                    disabled={saldoDPSaya <= 0}
                  >
                    Day Off Payment / DP (Sisa: {saldoDPSaya.toFixed(2)} Hari)
                  </option>
                  <option
                    value="Klaim Saldo DP (Masuk Hari Libur)"
                    disabled={userDPMultiplier === 0}
                  >
                    Pengajuan Saldo DP (Masuk Libur / PH) —{" "}
                    {userDPMultiplier === 0
                      ? "Tidak Berhak (Level " + userLevelStr + ")"
                      : "Rasio 1 Hari = " + userDPMultiplier + " DP"}
                  </option>
                  <option value="Cuti Sakit">
                    Cuti Sakit (Wajib Upload Surat Dokter)
                  </option>
                  <option value="Extra Off" disabled={!canUseExtraOff}>
                    Klaim Extra Off (EO) —{" "}
                    {canUseExtraOff
                      ? "Berlaku 1 Bulan (Tim Operasional)"
                      : "Tidak Berlaku untuk " + user.Departemen}
                  </option>
                  <option
                    value="Pemakaian Extra Off (EO)"
                    disabled={!canUseExtraOff || saldoEOSaya <= 0}
                  >
                    Pemakaian Extra Off / EO (Sisa: {saldoEOSaya.toFixed(2)}{" "}
                    Hari)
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

              {isJenisSakit && (
                <div className="bg-rose-50/70 border border-rose-200 rounded-2xl p-4 space-y-2">
                  <label className="block text-xs font-bold text-rose-800 uppercase">
                    Upload Surat Keterangan Sakit dari Dokter *
                  </label>
                  <input
                    type="file"
                    accept="image/*,.pdf"
                    required
                    onChange={handleSuratSakitUpload}
                    className="w-full text-xs text-slate-700 file:mr-3 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-rose-600 file:text-white hover:file:bg-rose-700"
                  />
                  {formCuti.suratSakitName && (
                    <p className="text-[11px] font-semibold text-emerald-700">
                      File terpilih: {formCuti.suratSakitName}
                    </p>
                  )}
                </div>
              )}

              {isJenisExtraOff && (
                <div className="bg-blue-50/70 border border-blue-200 rounded-2xl p-4 text-xs text-blue-900 space-y-1">
                  <p className="font-bold">
                    Ketentuan Extra Off (Masa Aktif 1 Bulan)
                  </p>
                  <p className="text-[11px] text-blue-800">
                    Khusus tim operasional (Front Office, F&amp;B Service, F&amp;B
                    Product, Engineering, dan Housekeeping). Tidak memotong
                    saldo Cuti Tahunan maupun DP.
                  </p>
                </div>
              )}

              {/* RINGKASAN KALKULASI SALDO CUTI / DP SECARA REAL-TIME */}
              <div
                className={`rounded-2xl border p-4 space-y-2.5 text-xs ${
                  isSaldoKurang
                    ? "bg-rose-50/80 border-rose-200"
                    : "bg-slate-50 border-slate-200/90"
                }`}
              >
                <div className="grid grid-cols-12 items-center">
                  <span className="col-span-7 text-slate-600 font-medium">
                    {isJenisKlaimDP
                      ? `Total Masuk Libur (${formCuti.Jumlah_Hari} Hr × ${userDPMultiplier} DP)`
                      : "Total Pengajuan Cuti / DP"}
                  </span>
                  <span className="col-span-5 font-bold text-slate-900">
                    :{" "}
                    {isJenisKlaimDP
                      ? `+${dpDidapatEstimasi} DP`
                      : `${Number(formCuti.Jumlah_Hari || 0)} Hari`}
                  </span>
                </div>

                <div className="grid grid-cols-12 items-center">
                  <span className="col-span-7 text-slate-600 font-medium">
                    {isJenisDP || isJenisKlaimDP
                      ? "Saldo DP Tersedia Saat Ini"
                      : "Saldo Cuti Tersedia Saat Ini"}
                  </span>
                  <span className="col-span-5 font-bold text-slate-900">
                    : {saldoTersediaSaatIni.toFixed(2)}
                  </span>
                </div>

                <div className="grid grid-cols-12 items-center pt-1.5 border-t border-slate-200/80">
                  <span className="col-span-7 text-slate-700 font-semibold">
                    {isJenisKlaimDP
                      ? `Estimasi Saldo DP Jika Disetujui${
                          periodePengajuanLabel
                            ? ` (${periodePengajuanLabel})`
                            : ""
                        }`
                      : `Sisa Saldo Jika Disetujui${
                          periodePengajuanLabel
                            ? ` (${periodePengajuanLabel})`
                            : ""
                        }`}
                  </span>
                  <span
                    className={`col-span-5 font-black text-sm ${
                      isSaldoKurang
                        ? "text-rose-600"
                        : isJenisKlaimDP
                        ? "text-[#00215B]"
                        : "text-emerald-600"
                    }`}
                  >
                    : {estimasiSisaJikaDisetujui.toFixed(2)}
                  </span>
                </div>

                {isSaldoKurang && (
                  <p className="text-[11px] text-rose-600 font-semibold pt-1">
                    Perhatian: Jumlah hari pengajuan melebihi saldo yang
                    tersedia saat ini.
                  </p>
                )}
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
                disabled={loading || isSaldoKurang}
                className="w-full bg-[#00215B] hover:bg-[#001740] disabled:bg-slate-400 text-white font-bold py-3 rounded-xl shadow transition"
              >
                {loading ? "Mengirim..." : "Kirim Pengajuan"}
              </button>
            </form>
          </div>
        )}

        {/* ================================================================= */}
        {/* KONTEN PORTAL PRIBADI: RIWAYAT PENGAJUAN SAYA                     */}
        {/* ================================================================= */}
        {!isHRAdminView && activeTab === "riwayat" && (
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
                  {myPersonalPengajuan.length === 0 ? (
                    <tr>
                      <td
                        colSpan={4}
                        className="py-8 text-center text-slate-400"
                      >
                        Belum ada riwayat pengajuan.
                      </td>
                    </tr>
                  ) : (
                    myPersonalPengajuan.map((p) => (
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
        {/* KONTEN PORTAL PRIBADI: RINCIAN DP & MUTASI                        */}
        {/* ================================================================= */}
        {!isHRAdminView && activeTab === "dp_saya" && (
          <div className="space-y-6">
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
              <div className="p-5 border-b border-slate-200">
                <h2 className="font-bold text-slate-900">
                  Saldo DP Aktif Anda (Masa Berlaku 2 Bulan)
                </h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold text-slate-500 uppercase">
                      <th className="py-3 px-4">Jenis Saldo</th>
                      <th className="py-3 px-4">Tanggal Dapat</th>
                      <th className="py-3 px-4">Batas Berlaku (Expired)</th>
                      <th className="py-3 px-4 text-center">Sisa Aktif</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs">
                    {myPersonalDP.length === 0 ? (
                      <tr>
                        <td
                          colSpan={3}
                          className="py-6 text-center text-slate-400"
                        >
                          Tidak ada saldo DP aktif.
                        </td>
                      </tr>
                    ) : (
                      myPersonalDP.map((d) => {
                        const isEO = String(d.ID_DP || "").startsWith("EO-");
                        return (
                        <tr key={d.ID_DP}>
                          <td className="py-3 px-4">
                            <span className={`inline-block px-2 py-0.5 rounded-md text-[10px] font-bold ${isEO ? "bg-blue-100 text-blue-700" : "bg-[#00215B]/10 text-[#00215B]"}`}>
                              {isEO ? "Extra Off (EO)" : "DP"}
                            </span>
                          </td>
                          <td className="py-3 px-4">
                            {formatDateID(d.Tanggal_Dapat)}
                          </td>
                          <td className="py-3 px-4 font-bold text-rose-600">
                            {formatDateID(d.Tanggal_Expired)}
                          </td>
                          <td className="py-3 px-4 text-center font-black text-[#00215B]">
                            {d.Sisa_Aktif} Hari
                          </td>
                        </tr>
                        );
                      })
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
                    {myPersonalLogs.length === 0 ? (
                      <tr>
                        <td
                          colSpan={4}
                          className="py-6 text-center text-slate-400"
                        >
                          Belum ada riwayat mutasi saldo.
                        </td>
                      </tr>
                    ) : (
                      myPersonalLogs.map((l, idx) => (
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
                      ))
                    )}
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

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    ID Karyawan * (Format Teks: 00075, 0003)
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

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    Email (HOD/GM: Approval Cuti/DP • HR Mgr: Reminder Ultah &
                    Kontrak)
                  </label>
                  <input
                    type="email"
                    placeholder="nama@astonhotelsinternational.com"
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
                    <p className="text-[11px] text-[#00215B] font-semibold mt-1">
                      Masa kerja: {getMasaKerjaDetail(formKaryawan.Tanggal_Join)}
                    </p>
                  )}
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    {formKaryawan.Status_Karyawan.includes("PKWTT")
                      ? "Akhir Kontrak (Tetap)"
                      : "Tanggal Habis Kontrak DW / PKWT *"}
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
                    Tanggal Lahir (Notif Ultah HR)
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

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 bg-[#00215B]/5 p-3.5 rounded-2xl border border-[#00215B]/20">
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
                    {isEditMode ? "Reset PIN (Opsional)" : "PIN Login *"}
                  </label>
                  <div className="relative">
                    <input
                      type={showPinModal ? "text" : "password"}
                      required={!isEditMode}
                      autoComplete="new-password"
                      placeholder={isEditMode ? "Biarkan kosong" : "••••••"}
                      value={formKaryawan.PIN_Login}
                      onChange={(e) =>
                        setFormKaryawan({
                          ...formKaryawan,
                          PIN_Login: e.target.value,
                        })
                      }
                      className="w-full pl-3 pr-9 py-2 rounded-xl border border-slate-300 text-sm font-bold bg-white tracking-widest"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPinModal((prev) => !prev)}
                      className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-700"
                      title={showPinModal ? "Sembunyikan PIN" : "Lihat PIN"}
                    >
                      {showPinModal ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Level / Grade Jabatan (Menentukan Hak DP)
                  </label>
                  <select
                    value={formKaryawan.Level_Jabatan}
                    onChange={(e) =>
                      setFormKaryawan({
                        ...formKaryawan,
                        Level_Jabatan: e.target.value,
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold bg-white"
                  >
                    {LEVEL_OPTIONS.map((lv) => (
                      <option key={lv.value} value={lv.value}>
                        {lv.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="sm:col-span-2">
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
                    <option value="STAFF">STAFF (Approve HOD → HR Mgr)</option>
                    <option value="HOD">
                      HOD / MANAGER (Approve GM → HR Mgr)
                    </option>
                    <option value="GM">
                      GENERAL MANAGER (Approve HOD/HR Mgr)
                    </option>
                    <option value="HR_ADMIN">
                      HR ADMIN (Approve HR Manager)
                    </option>
                    <option value="HR_MANAGER">
                      HR MANAGER (Final Approval)
                    </option>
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
                  className="px-6 py-2.5 rounded-xl bg-[#00215B] hover:bg-[#001740] disabled:bg-slate-400 text-white text-xs font-bold shadow"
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
                    Tanggal Masuk Hari Libur (Dasar Masa Berlaku 2 Bulan)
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
                  className="px-5 py-2 rounded-xl bg-[#00215B] hover:bg-[#001740] disabled:bg-slate-400 text-white text-xs font-bold"
                >
                  {loading ? "Menyimpan..." : "Simpan Perubahan"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* MODAL GANTI PIN MANDIRI (SEMUA ROLE)                                */}
      {/* =================================================================== */}
      {showChangePinModal && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-[#00215B]/10 flex items-center justify-center text-[#00215B]">
                <KeyRound className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-lg text-slate-900">
                  Ganti PIN Akses
                </h3>
                <p className="text-xs text-slate-500">
                  {user.Nama_Lengkap} ({user.ID_Karyawan})
                </p>
              </div>
            </div>

            <form onSubmit={handleChangePin} className="mt-5 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">
                  PIN Lama *
                </label>
                <div className="relative">
                  <input
                    type={showOldPin ? "text" : "password"}
                    required
                    placeholder="Masukkan PIN saat ini"
                    value={changePinForm.old_pin}
                    onChange={(e) =>
                      setChangePinForm({
                        ...changePinForm,
                        old_pin: e.target.value,
                      })
                    }
                    className="w-full pl-3.5 pr-10 py-2.5 rounded-xl border border-slate-300 text-sm font-bold tracking-widest"
                  />
                  <button
                    type="button"
                    onClick={() => setShowOldPin((prev) => !prev)}
                    className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-700"
                  >
                    {showOldPin ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">
                  PIN Baru (6 Digit Angka) *
                </label>
                <div className="relative">
                  <input
                    type={showNewPin ? "text" : "password"}
                    required
                    maxLength={6}
                    inputMode="numeric"
                    placeholder="••••••"
                    value={changePinForm.new_pin}
                    onChange={(e) =>
                      setChangePinForm({
                        ...changePinForm,
                        new_pin: e.target.value.replace(/\D/g, ""),
                      })
                    }
                    className="w-full pl-3.5 pr-10 py-2.5 rounded-xl border border-slate-300 text-sm font-bold tracking-widest"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPin((prev) => !prev)}
                    className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-700"
                  >
                    {showNewPin ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">
                  Konfirmasi PIN Baru *
                </label>
                <div className="relative">
                  <input
                    type={showConfirmPin ? "text" : "password"}
                    required
                    maxLength={6}
                    inputMode="numeric"
                    placeholder="Ulangi 6 digit PIN baru"
                    value={changePinForm.confirm_pin}
                    onChange={(e) =>
                      setChangePinForm({
                        ...changePinForm,
                        confirm_pin: e.target.value.replace(/\D/g, ""),
                      })
                    }
                    className="w-full pl-3.5 pr-10 py-2.5 rounded-xl border border-slate-300 text-sm font-bold tracking-widest"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPin((prev) => !prev)}
                    className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-700"
                  >
                    {showConfirmPin ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowChangePinModal(false)}
                  className="px-4 py-2 rounded-xl border border-slate-300 text-xs font-bold text-slate-600"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-5 py-2 rounded-xl bg-[#00215B] hover:bg-[#001740] disabled:bg-slate-400 text-white text-xs font-bold"
                >
                  {loading ? "Menyimpan..." : "Simpan PIN Baru"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
