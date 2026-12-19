"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { MeowCat, MOOD_META } from "@/components/MeowCat";

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!name.trim() || !email.trim().includes("@")) {
      setError("กรอกชื่อและอีเมลให้ครบถ้วน");
      return;
    }
    if (password.length < 6) {
      setError("รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim().toLowerCase(),
          password,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || data.message || "สมัครสมาชิกไม่สำเร็จ ลองใหม่อีกครั้ง");
        return;
      }

      setSuccess("สมัครสมาชิกสำเร็จ กำลังพาไปหน้าเข้าสู่ระบบ...");
      setTimeout(() => {
        router.push("/login");
      }, 1000);
    } catch {
      setError("ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen p-2.5 sm:p-5 bg-[var(--backdrop)] flex items-center justify-center">
      <div className="w-full max-w-[1380px] min-h-[calc(100vh-2.5rem)] bg-[var(--brand)] rounded-[36px] overflow-hidden grid grid-cols-1 lg:grid-cols-[0.95fr_1.05fr] shadow-[var(--lift)]">
        {/* ฝั่งซ้าย: กรอบแดง + น้องแมวทราย */}
        <section className="p-5 sm:p-7 flex flex-col gap-4 text-[var(--on-brand)]">
          <div className="flex items-center gap-3">
            <MeowCat mood="interested" className="w-11 h-11 border-2 border-[var(--on-brand)]/70" />
            <b className="text-xl">MeowMoney</b>
          </div>

          <div className="relative flex-1 min-h-[260px] rounded-[28px] overflow-hidden bg-[#FBE9D0]">
            <img
              src={MOOD_META.interested.img}
              alt="น้องแมวทราย MeowMoney"
              className="absolute inset-0 w-full h-full object-cover"
            />
            <div className="absolute inset-x-0 bottom-0 bg-[var(--brand)] text-[var(--on-brand)] px-6 py-4 rounded-t-[28px]">
              <h2 className="text-xl sm:text-2xl font-semibold">จดทุกบาท น้องแมวช่วยดูให้</h2>
              <p className="text-sm opacity-95">
                บันทึกรายรับรายจ่าย ตั้งงบ และออมเงินตามเป้าหมาย
              </p>
            </div>
          </div>
        </section>

        {/* ฝั่งขวา: ฟอร์มลงทะเบียน */}
        <main className="bg-[var(--shell)] rounded-t-[36px] lg:rounded-t-none lg:rounded-l-[36px] p-6 sm:p-10 flex items-center justify-center">
          <div className="w-full max-w-[420px]">
            <h1 className="text-3xl font-light text-[var(--ink)] mb-5">
              <b className="font-semibold">สมัคร</b>สมาชิก
            </h1>

            {/* แท็บสลับไปหน้าเข้าสู่ระบบ */}
            <div className="grid grid-cols-2 bg-[var(--soft)] rounded-full p-1.5 mb-6 text-center text-sm font-medium">
              <Link
                href="/login"
                className="py-2.5 rounded-full text-[var(--muted)] hover:text-[var(--ink)] transition"
              >
                เข้าสู่ระบบ
              </Link>
              <span className="py-2.5 rounded-full bg-[var(--surface)] text-[var(--ink)] shadow-sm">
                สมัครสมาชิก
              </span>
            </div>

            {error && (
              <div role="alert" className="mb-4 px-4 py-2.5 rounded-2xl bg-[var(--tint)] text-[var(--brand-deep)] text-sm">
                {error}
              </div>
            )}
            {success && (
              <div className="mb-4 px-4 py-2.5 rounded-2xl bg-[var(--soft)] text-[var(--income)] text-sm">
                {success}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              <div>
                <label htmlFor="name" className="block text-sm font-medium mb-1.5">
                  ชื่อที่ให้น้องแมวเรียก
                </label>
                <input
                  id="name"
                  type="text"
                  autoComplete="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="เช่น มีมี่"
                  required
                  className="w-full bg-[var(--soft)] border-2 border-transparent focus:border-[var(--brand)] rounded-2xl px-4 py-3 outline-none transition"
                />
              </div>

              <div>
                <label htmlFor="email" className="block text-sm font-medium mb-1.5">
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
                  className="w-full bg-[var(--soft)] border-2 border-transparent focus:border-[var(--brand)] rounded-2xl px-4 py-3 outline-none transition"
                />
              </div>

              <div>
                <label htmlFor="password" className="block text-sm font-medium mb-1.5">
                  รหัสผ่าน (อย่างน้อย 6 ตัวอักษร)
                </label>
                <input
                  id="password"
                  type="password"
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  className="w-full bg-[var(--soft)] border-2 border-transparent focus:border-[var(--brand)] rounded-2xl px-4 py-3 outline-none transition"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="mm-btn w-full py-3 mt-2 disabled:opacity-60"
              >
                {loading ? "กำลังสมัครสมาชิก..." : "สมัครสมาชิก"}
              </button>
            </form>

            <p className="text-center text-sm text-[var(--muted)] mt-5">
              มีบัญชีอยู่แล้ว?{" "}
              <Link href="/login" className="text-[var(--brand)] font-semibold hover:underline">
                เข้าสู่ระบบ
              </Link>
            </p>
            <p className="text-center text-sm text-[var(--muted)] mt-2">
              <Link href="/" className="hover:underline">
                ← กลับไปดูวิธีใช้งาน
              </Link>
            </p>
          </div>
        </main>
      </div>
    </div>
  );
}
