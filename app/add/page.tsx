'use client';

import { useEffect, useState, FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

interface Category {
  id: string;
  name: string;
  type: 'INCOME' | 'EXPENSE';
  icon: string | null;
}

const todayStr = new Date().toISOString().slice(0, 10);

export default function AddTransactionPage() {
  const router = useRouter();
  const [categories, setCategories] = useState<Category[]>([]);
  const [type, setType] = useState<'EXPENSE' | 'INCOME'>('EXPENSE');
  const [amount, setAmount] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [title, setTitle] = useState('');
  const [note, setNote] = useState('');
  const [date, setDate] = useState(todayStr);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadCategories = async () => {
      try {
        const res = await fetch('/api/transactions');
        if (res.status === 401) {
          router.push('/login');
          return;
        }
        const data = await res.json();
        if (res.ok && Array.isArray(data.categories)) {
          setCategories(data.categories);
          const first = data.categories.find((c: Category) => c.type === 'EXPENSE');
          if (first) setCategoryId(first.id);
        }
      } catch {
        setError('โหลดหมวดหมู่ไม่สำเร็จ');
      } finally {
        setLoading(false);
      }
    };
    loadCategories();
  }, [router]);

  const filteredCats = categories.filter((c) => c.type === type);

  const handleTypeChange = (nextType: 'EXPENSE' | 'INCOME') => {
    setType(nextType);
    const first = categories.find((c) => c.type === nextType);
    setCategoryId(first ? first.id : '');
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const res = await fetch('/api/transactions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: title.trim() || filteredCats.find((c) => c.id === categoryId)?.name || 'รายการ',
          amount: Number(amount),
          type,
          categoryId,
          note: note.trim() || null,
          date,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'บันทึกรายการไม่สำเร็จ');
        return;
      }
      router.push('/dashboard');
      router.refresh();
    } catch {
      setError('ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FBF3E2] text-[#2F2420] pb-16">
      <header className="bg-[#B4272B] text-[#FFF3DC] px-6 py-4">
        <div className="max-w-3xl mx-auto flex items-center justify-between">
          <b className="text-xl font-bold">MeowMoney · เพิ่มรายการ</b>
          <Link
            href="/dashboard"
            className="border border-[#FFF3DC]/40 rounded-full px-4 py-1.5 text-sm hover:bg-[#861A1E] transition"
          >
            ← กลับหน้าภาพรวม
          </Link>
        </div>
      </header>

      <main className="max-w-3xl mx-auto p-6 grid grid-cols-1 md:grid-cols-[1.2fr_0.8fr] gap-6 items-start">
        <form
          onSubmit={handleSubmit}
          className="bg-[#FFFDF8] border border-[#EADBBF] rounded-3xl p-6 space-y-4"
        >
          <h1 className="text-2xl font-bold">บันทึกรายรับ / รายจ่าย</h1>

          {error && (
            <div role="alert" className="rounded-xl bg-[#F7DEDB] text-[#861A1E] px-4 py-3 text-sm font-medium">
              {error}
            </div>
          )}

          <div className="grid grid-cols-2 bg-[#F6E8CC] rounded-full p-1 gap-1">
            <button
              type="button"
              onClick={() => handleTypeChange('EXPENSE')}
              className={`py-2 rounded-full font-medium transition ${
                type === 'EXPENSE' ? 'bg-[#FFFDF8] text-[#B4272B] shadow-sm' : 'text-[#75625A]'
              }`}
            >
              รายจ่าย
            </button>
            <button
              type="button"
              onClick={() => handleTypeChange('INCOME')}
              className={`py-2 rounded-full font-medium transition ${
                type === 'INCOME' ? 'bg-[#FFFDF8] text-[#55602B] shadow-sm' : 'text-[#75625A]'
              }`}
            >
              รายรับ
            </button>
          </div>

          <div>
            <label htmlFor="amount" className="block text-sm font-medium mb-1">
              จำนวนเงิน (บาท)
            </label>
            <input
              id="amount"
              type="number"
              min="0.01"
              step="0.01"
              required
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="เช่น 65"
              className="w-full rounded-xl border border-[#EADBBF] bg-white px-4 py-2.5 outline-none focus:border-[#B4272B]"
            />
          </div>

          <div>
            <label htmlFor="category" className="block text-sm font-medium mb-1">
              หมวดหมู่
            </label>
            <select
              id="category"
              required
              disabled={loading || filteredCats.length === 0}
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="w-full rounded-xl border border-[#EADBBF] bg-white px-4 py-2.5 outline-none focus:border-[#B4272B]"
            >
              {filteredCats.length === 0 ? (
                <option value="">ยังไม่มีหมวดหมู่ของประเภทนี้</option>
              ) : (
                filteredCats.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.icon || '•'} {c.name}
                  </option>
                ))
              )}
            </select>
          </div>

          <div>
            <label htmlFor="title" className="block text-sm font-medium mb-1">
              ชื่อรายการ
            </label>
            <input
              id="title"
              type="text"
              maxLength={80}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="เช่น ข้าวมันไก่"
              className="w-full rounded-xl border border-[#EADBBF] bg-white px-4 py-2.5 outline-none focus:border-[#B4272B]"
            />
          </div>

          <div>
            <label htmlFor="note" className="block text-sm font-medium mb-1">
              หมายเหตุ (ไม่บังคับ)
            </label>
            <input
              id="note"
              type="text"
              maxLength={200}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="เช่น มื้อกลางวันกับเพื่อน"
              className="w-full rounded-xl border border-[#EADBBF] bg-white px-4 py-2.5 outline-none focus:border-[#B4272B]"
            />
          </div>

          <div>
            <label htmlFor="date" className="block text-sm font-medium mb-1">
              วันที่
            </label>
            <input
              id="date"
              type="date"
              required
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full rounded-xl border border-[#EADBBF] bg-white px-4 py-2.5 outline-none focus:border-[#B4272B]"
            />
          </div>

          <button
            type="submit"
            disabled={submitting || filteredCats.length === 0}
            className="w-full rounded-full bg-[#B4272B] text-[#FFF3DC] py-3 font-semibold hover:bg-[#861A1E] disabled:opacity-60 transition"
          >
            {submitting ? 'กำลังบันทึก...' : 'บันทึกรายการ'}
          </button>
        </form>

        <aside className="bg-[#F6E8CC] rounded-3xl p-6 text-center space-y-2">
          <div className="text-sm text-[#75625A]">พรีวิวรายการ</div>
          <div className={`text-3xl font-bold ${type === 'INCOME' ? 'text-[#55602B]' : 'text-[#B4272B]'}`}>
            {type === 'INCOME' ? '+' : '−'}฿{Number(amount || 0).toLocaleString()}
          </div>
          <div className="font-medium">{title.trim() || 'ชื่อรายการ'}</div>
          <div className="text-xs text-[#75625A]">{date}</div>
        </aside>
      </main>
    </div>
  );
}
