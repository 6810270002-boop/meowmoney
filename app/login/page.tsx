"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { MeowCat, MOOD_META } from "@/components/MeowCat";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    if (!email.trim() || !password) {
      setError("กรอกอีเมลและรหัสผ่านให้ครบถ้วน");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          password,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || data.message || "อีเมลหรือรหัสผ่านไม่ถูกต้อง");
        return;
      }

      router.push("/dashboard");
      router.refresh();
    } catch {
      setError("ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen p-2.5 sm:p-5 bg-[var(--backdrop)] flex items-center justify-center">
      <div className="w-full max-w-[1380px] bg-[var(--brand)] rounded-[36px] overflow-hidden grid grid-cols-1 lg:grid-cols-[0.95fr_1.05fr] shadow-[var(--lift)]">
        {/* ฝั่งซ้าย: กรอบแดง + น้องแมวทราย */}
        <section className="p-5 sm:p-7 flex flex-col gap-4 text-[var(--on-brand)]">
          <div className="flex items-center gap-3">
            <MeowCat mood="interested" className="w-11 h-11 ring-2 ring-white/70" />
            <b className="text-xl">MeowMoney</b>
          </div>

          <div className="relative h-[380px] sm:h-[440px] rounded-[28px] overflow-hidden bg-[var(--brand)] flex items-center justify-center pb-20 px-4">
            <img
              src={MOOD_META.interested.img}
              alt="น้องแมวทราย MeowMoney"
              onError={(e) => {
                const img = e.currentTarget;
                if (!img.dataset.fallback) {
                  img.dataset.fallback = "1";
                  img.src = "/file.svg";
                }
              }}
              className="max-h-full max-w-full w-auto h-auto object-contain rounded-2xl mm-bob"
            />
            <div className="absolute inset-x-0 bottom-0 bg-[var(--brand)] text-[var(--on-brand)] px-6 py-4 rounded-t-[28px]">
              <h2 className="text-xl sm:text-2xl font-semibold">จดทุกบาท น้องแมวช่วยดูให้</h2>
              <p className="text-sm opacity-95">
                เข้าสู่ระบบเพื่อบันทึกรายรับรายจ่าย ตั้งงบ และออมเงิน
              </p>
            </div>
          </div>
        </section>

        {/* ฝั่งขวา: ฟอร์มเข้าสู่ระบบ */}
        <main className="bg-[var(--shell)] rounded-t-[36px] lg:rounded-t-none lg:rounded-l-[36px] p-6 sm:p-10 flex items-center justify-center">
          <div className="w-full max-w-[420px]">
            <h1 className="text-3xl font-light text-[var(--ink)] mb-6">
              <b className="font-semibold">เข้าสู่</b>ระบบ
            </h1>

            {error && (
              <div
                role="alert"
                className="mb-4 px-4 py-2.5 rounded-2xl bg-[var(--tint)] text-[var(--brand-deep)] text-sm"
              >
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              <div>
                <label htmlFor="email" className="block text-sm font-medium mb-1.5 text-[var(--ink)]">
                  อีเมล
                </label>
                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  required
                  className="w-full bg-[var(--soft)] border-2 border-transparent focus:border-[var(--brand)] rounded-2xl px-4 py-3 outline-none transition text-[var(--ink)]"
                />
              </div>

              <div>
                <label htmlFor="password" className="block text-sm font-medium mb-1.5 text-[var(--ink)]">
                  รหัสผ่าน
                </label>
                <input
                  id="password"
                  type="password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  className="w-full bg-[var(--soft)] border-2 border-transparent focus:border-[var(--brand)] rounded-2xl px-4 py-3 outline-none transition text-[var(--ink)]"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="mm-btn w-full py-3 mt-2 disabled:opacity-60"
              >
                {loading ? "กำลังเข้าสู่ระบบ..." : "เข้าสู่ระบบ"}
              </button>
            </form>

            <p className="text-center text-sm text-[var(--muted)] mt-6">
              <Link href="/" className="hover:underline">
                ← กลับไปหน้าแรก
              </Link>
            </p>
          </div>
        </main>
      </div>
    </div>
  );
}
