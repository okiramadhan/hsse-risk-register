import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "HSSE Risk Register System",
  description: "Aplikasi Manajemen Penilaian dan Mitigasi Risiko K3LL Operasional JTB Field",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className="dark">
      <body className="min-h-screen bg-slate-950 text-slate-100 antialiased selection:bg-emerald-500 selection:text-slate-950">
        {children}
      </body>
    </html>
  );
}
