"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { ShieldCheck, Lock, Mail, ArrowRight, UserCheck, ShieldAlert, AlertCircle } from "lucide-react";
import { loginWithCredentials, getStoredSession } from "@/lib/auth";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    // If already logged in, redirect to dashboard
    const existing = getStoredSession();
    if (existing) {
      router.push("/");
    }
  }, [router]);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMsg("");

    setTimeout(() => {
      const result = loginWithCredentials(email, password);
      if (result.success) {
        router.push("/");
      } else {
        setErrorMsg(result.error || "Gagal masuk");
        setIsLoading(false);
      }
    }, 400);
  };

  const handleQuickFill = (demoEmail: string, demoPass: string) => {
    setEmail(demoEmail);
    setPassword(demoPass);
    setErrorMsg("");
  };

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col justify-center items-center px-4 py-12 relative overflow-hidden font-sans">
      <div className="w-full max-w-md space-y-6 relative z-10">
        {/* Brand Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center justify-center p-3.5 bg-[#005BAA] rounded-2xl shadow-xl shadow-blue-500/20 mb-2">
            <ShieldCheck className="w-8 h-8 text-white font-bold" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
            HSSE Risk Register
          </h1>
        </div>

        {/* Card Login */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-xl space-y-5 relative overflow-hidden">
          {/* Card Top Tri-color Stripe */}
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#005BAA] via-[#94C83D] to-[#ED1C24]" />

          <div className="border-b border-slate-200 pb-3">
            <h2 className="text-base font-bold text-slate-900">Masuk ke Sistem HSSE</h2>
            <p className="text-xs text-slate-500">Gunakan akun kredensial terdaftar untuk melanjutkan.</p>
          </div>

          {errorMsg && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2 font-medium">
              <AlertCircle className="w-4 h-4 flex-shrink-0 text-red-600" />
              <span>{errorMsg}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Alamat Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@mail.com"
                  className="w-full pl-10 pr-4 py-2.5 text-xs sm:text-sm bg-slate-50 border border-slate-300 rounded-xl text-slate-900 placeholder-slate-400 focus:outline-none focus:border-[#005BAA] focus:bg-white focus:ring-2 focus:ring-[#005BAA]/20 transition"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Kata Sandi (Password)
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-4 py-2.5 text-xs sm:text-sm bg-slate-50 border border-slate-300 rounded-xl text-slate-900 placeholder-slate-400 focus:outline-none focus:border-[#005BAA] focus:bg-white focus:ring-2 focus:ring-[#005BAA]/20 transition"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-2.5 px-4 bg-gradient-to-r from-[#005BAA] to-[#0284C7] hover:from-[#004C8C] hover:to-[#0369A1] disabled:opacity-50 text-white font-bold text-xs sm:text-sm rounded-xl transition shadow-md shadow-blue-500/25 flex items-center justify-center gap-2 mt-2 cursor-pointer"
            >
              <span>{isLoading ? "Memproses..." : "Masuk ke Dashboard"}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {/* Quick Demo Access Buttons */}
          <div className="pt-4 border-t border-slate-200 space-y-3">
            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider text-center">
              Pilih Role Pengguna (Klik untuk Auto-Fill)
            </p>
            <div className="space-y-2">
              {/* Staff HSSE PMSRM */}
              <button
                type="button"
                onClick={() => handleQuickFill("staff@mail.com", "staff123")}
                className="w-full p-2.5 rounded-xl bg-slate-50 hover:bg-blue-50/70 border border-slate-200 hover:border-blue-300 text-left transition group cursor-pointer"
              >
                <div className="flex items-center justify-between mb-0.5">
                  <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                    <UserCheck className="w-3.5 h-3.5 text-[#005BAA]" />
                    Staff HSSE PMSRM
                  </span>
                  <span className="text-[9px] px-1.5 py-0.2 rounded bg-blue-100 text-[#005BAA] border border-blue-200 font-bold">
                    Input & Edit
                  </span>
                </div>
                <div className="flex items-center justify-between text-[10px] text-slate-500">
                  <span>staff@mail.com</span>
                  <span className="font-mono text-slate-400">Pass: staff123</span>
                </div>
              </button>

              {/* Senior Analyst HSSE PMSRM (Approval) */}
              <button
                type="button"
                onClick={() => handleQuickFill("senior@mail.com", "senior123")}
                className="w-full p-2.5 rounded-xl bg-slate-50 hover:bg-emerald-50/70 border border-slate-200 hover:border-emerald-300 text-left transition group cursor-pointer"
              >
                <div className="flex items-center justify-between mb-0.5">
                  <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                    Senior Analyst HSSE PMSRM
                  </span>
                  <span className="text-[9px] px-1.5 py-0.2 rounded bg-emerald-100 text-emerald-800 border border-emerald-200 font-bold">
                    Approval & Evaluasi
                  </span>
                </div>
                <div className="flex items-center justify-between text-[10px] text-slate-500">
                  <span>senior@mail.com</span>
                  <span className="font-mono text-slate-400">Pass: senior123</span>
                </div>
              </button>

              {/* Manager HSSE */}
              <button
                type="button"
                onClick={() => handleQuickFill("manager@mail.com", "manager123")}
                className="w-full p-2.5 rounded-xl bg-slate-50 hover:bg-amber-50/70 border border-slate-200 hover:border-amber-300 text-left transition group cursor-pointer"
              >
                <div className="flex items-center justify-between mb-0.5">
                  <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                    <ShieldAlert className="w-3.5 h-3.5 text-amber-600" />
                    Manager HSSE
                  </span>
                  <span className="text-[9px] px-1.5 py-0.2 rounded bg-amber-100 text-amber-800 border border-amber-200 font-bold">
                    Executive / Approval
                  </span>
                </div>
                <div className="flex items-center justify-between text-[10px] text-slate-500">
                  <span>manager@mail.com</span>
                  <span className="font-mono text-slate-400">Pass: manager123</span>
                </div>
              </button>
            </div>
          </div>
        </div>

        {/* Footer info */}
        <p className="text-center text-xs text-slate-400 font-medium">
          PT Pertamina EP • Regional 2 • Zona 7 HSSE Management System
        </p>
      </div>
    </div>
  );
}
