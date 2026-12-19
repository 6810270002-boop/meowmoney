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

interface TransactionItem {
  id: string;
  title: string;
  amount: number;
  type: 'INCOME' | 'EXPENSE';
  note: string | null;
  date: string;
  categoryId: string;
  categoryName: string;
  icon: string;
}

export default function HistoryPage() {
  const router = useRouter();
  const [transactions, setTransactions] = useState<TransactionItem[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [filterType, setFilterType] = useState<'ALL' | 'INCOME' | 'EXPENSE'>('ALL');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [editing, setEditing] = useState<TransactionItem | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editAmount, setEditAmount] = useState('');
  const [editCategoryId, setEditCategoryId] = useState('');
  const [editNote, setEditNote] = useState('');
  const [saving, setSaving] = useState(false);

  const loadData = async () => {
    try {
      const res = await fetch('/api/transactions');
      if (res.status === 401) {
        router.push('/login');
        return;
      }
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'โหลดประวัติไม่สำเร็จ');
        return;
      }
      setTransactions(data.transactions || []);
      setCategories(data.categories || []);
    } catch {
      setError('ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [router]);

  const startEdit = (t: TransactionItem) => {
    setEditing(t);
    setEditTitle(t.title);
    setEditAmount(String(t.amount));
    setEditCategoryId(t.categoryId);
    setEditNote(t.note || '');
  };

  const handleUpdate = async (e: FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    setError('');
    try {
      const res = await fetch(`/api/transactions/${editing.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: editTitle.trim(),
          amount: Number(editAmount),
          categoryId: editCategoryId,
          note: editNote.trim() || null,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'แก้ไขไม่สำเร็จ');
        return;
      }
      setEditing(null);
      await loadData();
    } catch {
      setError('ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    setError('');
    try {
      const res = await fetch(`/api/transactions/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'ลบไม่สำเร็จ');
        return;
      }
      setTransactions((prev) => prev.filter((item) => item.id !== id));
    } catch {
      setError('ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้');
    }
  };

  const filtered = transactions.filter((t) => (filterType === 'ALL' ? true : t.type === filterType));

  return (
    <div className="min-h-screen bg-[#FBF3E2] text-[#2F2420] pb-16">
      <header className="bg-[#B4272B] text-[#FFF3DC] px-6 py-4">
        <div className="max-w-4xl mx-auto flex items-center justify-between gap-3">
          <b className="text-xl font-bold">MeowMoney · ประวัติรายการ</b>
          <div className="flex items-center gap-2">
            <Link
              href="/add"
              className="bg-[#FFF3DC] text-[#861A1E] rounded-full px-4 py-1.5 text-sm font-semibold"
            >
              + เพิ่มรายการ
            </Link>
            <Link
              href="/dashboard"
              className="border border-[#FFF3DC]/40 rounded-full px-4 py-1.5 text-sm hover:bg-[#861A1E] transition"
            >
              ภาพรวม
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto p-6 space-y-5">
        <div className="flex flex-wrap gap-2">
          {(['ALL', 'EXPENSE', 'INCOME'] as const).map((tp) => (
            <button
              key={tp}
              type="button"
              onClick={() => setFilterType(tp)}
              className={`rounded-full px-4 py-1.5 text-sm font-medium border transition ${
                filterType === tp
                  ? 'bg-[#B4272B] text-[#FFF3DC] border-[#B4272B]'
                  : 'bg-[#FFFDF8] text-[#75625A] border-[#EADBBF]'
              }`}
            >
              {tp === 'ALL' ? 'ทั้งหมด' : tp === 'EXPENSE' ? 'รายจ่าย' : 'รายรับ'}
            </button>
          ))}
        </div>

        {error && (
          <div role="alert" className="rounded-xl bg-[#F7DEDB] text-[#861A1E] px-4 py-3 text-sm font-medium">
            {error}
          </div>
        )}

        <div className="bg-[#FFFDF8] border border-[#EADBBF] rounded-3xl p-6">
          {loading ? (
            <p className="text-sm text-[#75625A]">กำลังโหลดประวัติ…</p>
          ) : filtered.length === 0 ? (
            <p className="text-sm text-[#75625A]">ยังไม่มีรายการในหมวดตัวกรองนี้</p>
          ) : (
            <div className="divide-y divide-[#EADBBF]/60">
              {filtered.map((t) => (
                <div key={t.id} className="py-3.5 flex items-center gap-3">
                  <span className="w-10 h-10 rounded-full bg-[#F6E8CC] grid place-items-center text-lg">
                    {t.icon}
                  </span>
                  <div className="flex-1 min-w-0">
                    <div className="font-medium truncate">{t.title}</div>
                    <div className="text-xs text-[#75625A]">
                      {t.categoryName} · {new Date(t.date).toLocaleDateString('th-TH')}
                      {t.note ? ` · ${t.note}` : ''}
                    </div>
                  </div>
                  <div className={`font-semibold whitespace-nowrap ${t.type === 'INCOME' ? 'text-[#55602B]' : 'text-[#B4272B]'}`}>
                    {t.type === 'INCOME' ? '+' : '−'}฿{t.amount.toLocaleString()}
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => startEdit(t)}
                      className="text-xs border border-[#EADBBF] rounded-full px-3 py-1 hover:border-[#B4272B]"
                    >
                      แก้ไข
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(t.id)}
                      className="text-xs bg-[#F7DEDB] text-[#861A1E] rounded-full px-3 py-1 hover:bg-[#B4272B] hover:text-white transition"
                    >
                      ลบ
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {editing && (
          <form
            onSubmit={handleUpdate}
            className="bg-[#FFFDF8] border border-[#B4272B] rounded-3xl p-6 space-y-4"
          >
            <h2 className="text-lg font-bold">แก้ไขรายการ: {editing.title}</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">ชื่อรายการ</label>
                <input
                  type="text"
                  required
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className="w-full rounded-xl border border-[#EADBBF] bg-white px-3.5 py-2"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">จำนวนเงิน (บาท)</label>
                <input
                  type="number"
                  min="0.01"
                  step="0.01"
                  required
                  value={editAmount}
                  onChange={(e) => setEditAmount(e.target.value)}
                  className="w-full rounded-xl border border-[#EADBBF] bg-white px-3.5 py-2"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">หมวดหมู่</label>
                <select
                  value={editCategoryId}
                  onChange={(e) => setEditCategoryId(e.target.value)}
                  className="w-full rounded-xl border border-[#EADBBF] bg-white px-3.5 py-2"
                >
                  {categories
                    .filter((c) => c.type === editing.type)
                    .map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.icon || '•'} {c.name}
                      </option>
                    ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">หมายเหตุ</label>
                <input
                  type="text"
                  value={editNote}
                  onChange={(e) => setEditNote(e.target.value)}
                  className="w-full rounded-xl border border-[#EADBBF] bg-white px-3.5 py-2"
                />
              </div>
            </div>
            <div className="flex gap-2 justify-end">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="border border-[#EADBBF] rounded-full px-4 py-2 text-sm"
              >
                ยกเลิก
              </button>
              <button
                type="submit"
                disabled={saving}
                className="bg-[#B4272B] text-[#FFF3DC] rounded-full px-5 py-2 text-sm font-semibold"
              >
                {saving ? 'กำลังบันทึก...' : 'บันทึกการแก้ไข'}
              </button>
            </div>
          </form>
        )}
      </main>
    </div>
  );
}
