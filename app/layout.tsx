import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "HSSE Risk Register (HIRADC) System",
  description: "Hazard Identification, Risk Assessment and Determining Control Web Application with 5x5 Heatmap Matrix",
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
