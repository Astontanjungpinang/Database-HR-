import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Hotel HRIS & Leave Management",
  description: "Sistem Database Karyawan, Cuti Tahunan & Day Off Payment Perhotelan",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id">
      <body className="bg-slate-50 text-slate-800 antialiased">{children}</body>
    </html>
  );
}
