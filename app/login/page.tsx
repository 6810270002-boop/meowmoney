'use client';

import { useState, FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function LoginPage() {
  const router = useRouter();
  const [tab, setTab] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setLoading(true);

    try {
      const endpoint = tab === 'login' ? '/api/auth/login' : '/api/auth/register';
      const payload = tab === 'login' ? { email, password } : { name, email, password };

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'เกิดข้อผิดพลาด กรุณาลองอีกครั้ง');
        return;
      }

      if (tab === 'register') {
        setMessage('สมัครสมาชิกสำเร็จ เข้าสู่ระบบได้เลย');
        setTab('login');
        setPassword('');
      } else {
        router.push('/dashboard');
        router.refresh();
      }
    } catch {
      setError('ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen grid grid-cols-1 md:grid-cols-[1.05fr_1fr] bg-[#FBF3E2] text-[#2F2420]">
      {/* ฝั่งซ้าย: พื้นสีแดง + โลโก้ */}
      <section className="bg-[#B4272B] text-[#FFF3DC] flex flex-col justify-center items-start p-8 md:p-16 gap-5">
        <div className="flex items-center gap-3">
          <span className="text-4xl">🐱</span>
          <b className="text-3xl font-bold tracking-wide">MeowMoney</b>
        </div>
        <h1 className="text-3xl md:text-5xl font-bold leading-tight">
          จดทุกบาท
          <br />
          น้องแมวช่วยดูให้
        </h1>
        <p className="max-w-sm opacity-90 text-base md:text-lg leading-relaxed">
          บันทึกรายรับรายจ่าย ตั้งงบ และออมเงินตามเป้าหมาย พร้อมน้องแมวทรายที่คอยบอกว่าวันนี้คุณใช้เงินเป็นอย่างไร
        </p>
      </section>

      {/* ฝั่งขวา: ฟอร์มเข้าสู่ระบบ / สมัครสมาชิก */}
      <section className="flex items-center justify-center p-6 md:p-12">
        <div className="w-full max-w-md bg-[#FFFDF8] border border-[#EADBBF] rounded-3xl p-7 shadow-sm">
          <div className="grid grid-cols-2 bg-[#F6E8CC] rounded-full p-1 gap-1 mb-6">
            <button
              type="button"
              onClick={() => {
                setTab('login');
                setError('');
                setMessage('');
              }}
              className={`py-2.5 rounded-full font-medium transition ${
                tab === 'login' ? 'bg-[#FFFDF8] text-[#B4272B] shadow-sm' : 'text-[#75625A]'
              }`}
            >
              เข้าสู่ระบบ
            </button>
            <button
              type="button"
              onClick={() => {
                setTab('register');
                setError('');
                setMessage('');
              }}
              className={`py-2.5 rounded-full font-medium transition ${
                tab === 'register' ? 'bg-[#FFFDF8] text-[#B4272B] shadow-sm' : 'text-[#75625A]'
              }`}
            >
              สมัครสมาชิก
            </button>
          </div>

          {message && (
            <div className="mb-4 rounded-xl bg-[#F6E8CC] text-[#55602B] px-4 py-3 text-sm font-medium">
              {message}
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="mb-4 rounded-xl bg-[#F7DEDB] text-[#861A1E] px-4 py-3 text-sm font-medium"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {tab === 'register' && (
              <div>
                <label htmlFor="name" className="block text-sm font-medium mb-1.5">
                  ชื่อที่ให้น้องแมวเรียก
                </label>
                <input
                  id="name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="เช่น มีมี่"
                  className="w-full rounded-xl border border-[#EADBBF] bg-white px-4 py-2.5 outline-none focus:border-[#B4272B]"
                />
              </div>
            )}

            <div>
              <label htmlFor="email" className="block text-sm font-medium mb-1.5">
                อีเมล
              </label>
              <input
                id="email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-xl border border-[#EADBBF] bg-white px-4 py-2.5 outline-none focus:border-[#B4272B]"
              />
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium mb-1.5">
                {tab === 'register' ? 'รหัสผ่าน (อย่างน้อย 6 ตัวอักษร)' : 'รหัสผ่าน'}
              </label>
              <input
                id="password"
                type="password"
                required
                minLength={tab === 'register' ? 6 : 1}
                autoComplete={tab === 'login' ? 'current-password' : 'new-password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border border-[#EADBBF] bg-white px-4 py-2.5 outline-none focus:border-[#B4272B]"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-full bg-[#B4272B] text-[#FFF3DC] py-3 font-semibold hover:bg-[#861A1E] disabled:opacity-60 transition"
            >
              {loading
                ? 'กำลังดำเนินการ...'
                : tab === 'login'
                  ? 'เข้าสู่ระบบ'
                  : 'สมัครสมาชิก'}
            </button>
          </form>

          <p className="text-center text-sm text-[#75625A] mt-5">
            <Link href="/" className="text-[#B4272B] font-semibold hover:underline">
              ← กลับไปดูวิธีใช้งาน
            </Link>
          </p>
        </div>
      </section>
    </div>
  );
}
