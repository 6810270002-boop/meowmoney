"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { MeowCat, MOOD_META } from "@/components/MeowCat";

type AuthTab = "login" | "register";

export default function LoginPage() {
  const router = useRouter();
  const [tab, setTab] = useState<AuthTab>("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showGuide, setShowGuide] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    if (tab === "register" && !name.trim()) {
      setError("กรุณากรอกชื่อที่ให้น้องแมวเรียก");
      return;
    }
    if (!email.trim() || !password) {
      setError("กรอกอีเมลและรหัสผ่านให้ครบถ้วน");
      return;
    }
    if (tab === "register" && password.length < 6) {
      setError("รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร");
      return;
    }

    setLoading(true);
    try {
      const endpoint = tab === "login" ? "/api/auth/login" : "/api/auth/register";
      const payload =
        tab === "login"
          ? { email: email.trim().toLowerCase(), password }
          : { name: name.trim(), email: email.trim().toLowerCase(), password };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(
          data.error ||
            data.message ||
            (tab === "login"
              ? "อีเมลหรือรหัสผ่านไม่ถูกต้อง"
              : "สมัครสมาชิกไม่สำเร็จ")
        );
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

  function switchTab(next: AuthTab) {
    setTab(next);
    setError(null);
  }

  return (
    <div className="min-h-screen p-2.5 sm:p-5 bg-[#EBD3A8]/35 flex items-center justify-center">
      <div className="w-full max-w-[1120px] bg-[#B4272B] rounded-[36px] overflow-hidden grid grid-cols-1 lg:grid-cols-[0.95fr_1.05fr] shadow-[0_20px_50px_rgba(134,26,30,0.18)]">
        {/* ฝั่งซ้าย: กรอบแดง + น้องแมวทราย */}
        <section className="p-6 sm:p-8 flex flex-col gap-4 text-[#FFF3DC]">
          <div className="flex items-center gap-3">
            <MeowCat mood="interested" className="w-11 h-11 rounded-full ring-2 ring-white/70 bg-[#FFF3DC]" />
            <b className="text-xl tracking-tight">MeowMoney</b>
          </div>

          <div className="relative h-[320px] sm:h-[420px] rounded-[28px] overflow-hidden bg-[#B4272B] flex items-center justify-center pb-20 px-4">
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
            <div className="absolute inset-x-0 bottom-0 bg-[#9E1F23] text-[#FFF3DC] px-6 py-4 rounded-t-[28px]">
              <h2 className="text-xl sm:text-2xl font-semibold">จดทุกบาท น้องแมวช่วยดูให้</h2>
              <p className="text-sm opacity-95">
                {tab === "login"
                  ? "เข้าสู่ระบบเพื่อบันทึกรายรับรายจ่าย ตั้งงบ และออมเงิน"
                  : "สมัครสมาชิกเพื่อเริ่มต้นวางแผนการเงินกับน้องแมว"}
              </p>
            </div>
          </div>
        </section>

        {/* ฝั่งขวา: ฟอร์มเข้าสู่ระบบ / สมัครสมาชิก */}
        <main className="bg-[#FFF8EC] rounded-t-[36px] lg:rounded-t-none lg:rounded-l-[36px] p-6 sm:p-10 flex items-center justify-center">
          <div className="w-full max-w-[420px]">
            <h1 className="text-3xl font-light text-[#2F2420] mb-5">
              {tab === "login" ? (
                <>
                  <b className="font-semibold">เข้าสู่</b>ระบบ
                </>
              ) : (
                <>
                  <b className="font-semibold">สมัคร</b>สมาชิก
                </>
              )}
            </h1>

            {/* แท็บสลับ เข้าสู่ระบบ / สมัครสมาชิก */}
            <div className="grid grid-cols-2 gap-1 p-1 rounded-full bg-[#F5E7CE] mb-6">
              <button
                type="button"
                onClick={() => switchTab("login")}
                className={`py-2.5 rounded-full text-sm font-semibold transition ${
                  tab === "login"
                    ? "bg-white text-[#2F2420] shadow-sm"
                    : "text-[#7A655C] hover:text-[#2F2420]"
                }`}
              >
                เข้าสู่ระบบ
              </button>
              <button
                type="button"
                onClick={() => switchTab("register")}
                className={`py-2.5 rounded-full text-sm font-semibold transition ${
                  tab === "register"
                    ? "bg-white text-[#2F2420] shadow-sm"
                    : "text-[#7A655C] hover:text-[#2F2420]"
                }`}
              >
                สมัครสมาชิก
              </button>
            </div>

            {error && (
              <div
                role="alert"
                className="mb-4 px-4 py-2.5 rounded-2xl bg-[#F7DEDB] text-[#861A1E] text-sm"
              >
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              {tab === "register" && (
                <div>
                  <label htmlFor="name" className="block text-sm font-medium mb-1.5 text-[#2F2420]">
                    ชื่อที่ให้น้องแมวเรียก
                  </label>
                  <input
                    id="name"
                    type="text"
                    autoComplete="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="เช่น มีนา, ต้นกล้า"
                    required
                    className="w-full bg-[#F5E7CE] border-2 border-transparent focus:border-[#B4272B] rounded-2xl px-4 py-3 outline-none transition text-[#2F2420]"
                  />
                </div>
              )}

              <div>
                <label htmlFor="email" className="block text-sm font-medium mb-1.5 text-[#2F2420]">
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
                  className="w-full bg-[#F5E7CE] border-2 border-transparent focus:border-[#B4272B] rounded-2xl px-4 py-3 outline-none transition text-[#2F2420]"
                />
              </div>

              <div>
                <label htmlFor="password" className="block text-sm font-medium mb-1.5 text-[#2F2420]">
                  {tab === "register" ? "รหัสผ่าน (อย่างน้อย 6 ตัวอักษร)" : "รหัสผ่าน"}
                </label>
                <input
                  id="password"
                  type="password"
                  autoComplete={tab === "login" ? "current-password" : "new-password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  className="w-full bg-[#F5E7CE] border-2 border-transparent focus:border-[#B4272B] rounded-2xl px-4 py-3 outline-none transition text-[#2F2420]"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 mt-2 rounded-full bg-[#B4272B] text-[#FFF3DC] font-semibold shadow-[0_4px_0_#861A1E] hover:-translate-y-0.5 active:translate-y-0 transition disabled:opacity-60"
              >
                {loading
                  ? tab === "login"
                    ? "กำลังเข้าสู่ระบบ..."
                    : "กำลังสมัครสมาชิก..."
                  : tab === "login"
                  ? "เข้าสู่ระบบ"
                  : "สมัครสมาชิก"}
              </button>
            </form>

            <div className="flex items-center justify-between text-sm mt-5">
              <button
                type="button"
                onClick={() => setShowGuide(true)}
                className="text-[#861A1E] underline hover:opacity-80 font-medium"
              >
                ดูวิธีใช้งานอีกครั้ง
              </button>
              <Link href="/" className="text-[#7A655C] hover:underline">
                ← กลับไปหน้าแรก
              </Link>
            </div>
          </div>
        </main>
      </div>

      {/* Popup ดูวิธีใช้งานอีกครั้ง */}
      {showGuide && (
        <div
          className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4"
          onClick={() => setShowGuide(false)}
        >
          <div
            className="w-full max-w-md rounded-[28px] bg-[#FFF8EC] p-6 space-y-4 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="text-xl font-semibold text-[#2F2420]">วิธีใช้งาน MeowMoney</h2>
            <ol className="list-decimal list-inside space-y-2 text-sm text-[#5A4942]">
              <li>
                <b>สมัครสมาชิก / เข้าสู่ระบบ</b> ด้วยอีเมลและรหัสผ่านอย่างน้อย 6 ตัวอักษร
              </li>
              <li>
                <b>ตั้งงบประมาณรายหมวด</b> ในหน้าภาพรวม เพื่อให้น้องแมวช่วยคำนวณเปอร์เซ็นต์การใช้จ่าย
              </li>
              <li>
                <b>เพิ่มรายการ</b> รายรับหรือรายจ่ายในหน้าเพิ่ม ระบบจะอัปเดตงบและประวัติให้อัตโนมัติ
              </li>
              <li>
                <b>ตั้งเป้าหมายการออม</b> แล้วเติมเงินออมสะสมเพื่อให้น้องแมวดีใจเมื่อถึงเป้า
              </li>
            </ol>
            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="w-full py-2.5 rounded-full bg-[#B4272B] text-[#FFF3DC] font-semibold"
            >
              เข้าใจแล้ว
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
