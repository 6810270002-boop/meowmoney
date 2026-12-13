"use client";
import React, { useState } from "react";
import { useRouter } from "next/navigation";
export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!email.trim() || !password.trim()) {
      setError("กรุณากรอกอีเมลและรหัสผ่านให้ครบถ้วน");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.message || "อีเมลหรือรหัสผ่านไม่ถูกต้อง");
        setLoading(false);
        return;
      }
      router.push("/dashboard");
      router.refresh();
    } catch {
      setError("เกิดข้อผิดพลาดในการเชื ่อมต่อระบบ");
      setLoading(false);
    }
  };
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#C3423C] px-4 py-10 text-[#5C5539]">
      <div className="w-full max-w-md rounded-3xl border-2 border-[#644F37]/20 bg-[#FEF6E1] p-7 shadow-sm">
        <div className="mb-6 flex flex-col items-center text-center">
          <div className="mb-3 flex h-16 w-16 items-center justify-center rounded-2xl border-2 border-[#5C5539] bg
[#C3423C] text-lg font-extrabold text-[#FEF6E1]">
            (=^･ω･^=)
          </div>
          <h1 className="text-2xl font-extrabold text-[#5C5539]">MeowMoney</h1>
          <p className="mt-1 text-xs text-[#644F37]">
            เข้าสู ่ระบบเพื ่อจัดการงบประมาณและน้องแมว Money Cat
          </p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-bold text-[#5C5539]">
              อีเมล
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
              className="w-full rounded-xl border border-[#644F37]/30 bg-white px-3.5 py-2.5 text-sm text-[#5C5539] 
outline-none focus:border-[#C3423C]"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-[#5C5539]">
              รหัสผ่าน
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-xl border border-[#644F37]/30 bg-white px-3.5 py-2.5 text-sm text-[#5C5539] 
outline-none focus:border-[#C3423C]"
            />
          </div>
          {error && (
            <p className="rounded-xl border border-[#C3423C]/40 bg-[#C3423C]/10 px-3 py-2 text-xs font-semibold text
[#C3423C]">
              {error}
            </p>
          )}
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-[#C3423C] py-2.5 text-sm font-bold text-[#FEF6E1] transition 
hover:opacity-90 disabled:opacity-60"
          >
            {loading ? "กาลังเข้าสู ่ระบบ..." : "เข้าสู ่ระบบ"}
          </button>
        </form>
        <div className="mt-5 flex items-center justify-between border-t border-[#644F37]/15 pt-4 text-xs text
[#644F37]">
          <button
            type="button"
            onClick={() => router.push("/")}
            className="font-semibold hover:text-[#C3423C]"
          >
            กลับหน้าแนะนาเว็บ
          </button>
          <button
            type="button"
            onClick={() => router.push("/dashboard")}
            className="font-semibold hover:text-[#C3423C]"
          >
            ไปหน้า Dashboard
          </button>
        </div>
      </div>
    </div>
  );
}