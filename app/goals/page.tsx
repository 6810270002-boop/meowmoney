'use client';

import { useEffect, useState, FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

interface GoalItem {
  id: string;
  name: string;
  targetAmount: number;
  currentAmount: number;
  deadline: string | null;
  isCompleted: boolean;
}

export default function GoalsPage() {
  const router = useRouter();
  const [goals, setGoals] = useState<GoalItem[]>([]);
  const [name, setName] = useState('');
  const [targetAmount, setTargetAmount] = useState('');
  const [deadline, setDeadline] = useState('');
  const [addAmounts, setAddAmounts] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [msg, setMsg] = useState('');

  const loadGoals = async () => {
    try {
      const res = await fetch('/api/savings-goals');
      if (res.status === 401) {
        router.push('/login');
        return;
      }
      const data = await res.json();
      if (res.ok) setGoals(data.goals || []);
    } catch {
      setError('โหลดเป้าหมายไม่สำเร็จ');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadGoals();
  }, [router]);

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setMsg('');
    try {
      const res = await fetch('/api/savings-goals', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          targetAmount: Number(targetAmount),
          deadline: deadline || null,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'สร้างเป้าหมายไม่สำเร็จ');
        return;
      }
      setName('');
      setTargetAmount('');
      setDeadline('');
      setMsg('สร้างเป้าหมายสำเร็จ');
      await loadGoals();
    } catch {
      setError('ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้');
    }
  };

  const handleContribute = async (goalId: string) => {
    const val = Number(addAmounts[goalId] || 0);
    if (!(val > 0)) return;
    setError('');
    setMsg('');
    try {
      const res = await fetch(`/api/savings-goals/${goalId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ addAmount: val }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'เติมเงินไม่สำเร็จ');
        return;
      }
      setAddAmounts((prev) => ({ ...prev, [goalId]: '' }));
      setMsg(data.message || 'เติมเงินออมสำเร็จ');
      await loadGoals();
    } catch {
      setError('ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้');
    }
  };

  const handleDelete = async (goalId: string) => {
    try {
      const res = await fetch(`/api/savings-goals/${goalId}`, { method: 'DELETE' });
      if (res.ok) {
        setGoals((prev) => prev.filter((g) => g.id !== goalId));
      }
    } catch {
      setError('ลบเป้าหมายไม่สำเร็จ');
    }
  };

  return (
    <div className="min-h-screen bg-[#FBF3E2] text-[#2F2420] pb-16">
      <header className="bg-[#B4272B] text-[#FFF3DC] px-6 py-4">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <b className="text-xl font-bold">MeowMoney · เป้าหมายการออม</b>
          <Link
            href="/dashboard"
            className="border border-[#FFF3DC]/40 rounded-full px-4 py-1.5 text-sm hover:bg-[#861A1E] transition"
          >
            ← กลับหน้าภาพรวม
          </Link>
        </div>
      </header>

      <main className="max-w-4xl mx-auto p-6 space-y-6">
        {msg && (
          <div className="rounded-xl bg-[#E9F0DF] text-[#55602B] px-4 py-3 text-sm font-medium">{msg}</div>
        )}
        {error && (
          <div role="alert" className="rounded-xl bg-[#F7DEDB] text-[#861A1E] px-4 py-3 text-sm font-medium">{error}</div>
        )}

        <form
          onSubmit={handleCreate}
          className="bg-[#FFFDF8] border border-[#EADBBF] rounded-3xl p-6 grid grid-cols-1 sm:grid-cols-4 gap-3 items-end"
        >
          <div className="sm:col-span-2">
            <label className="block text-sm font-medium mb-1">ชื่อเป้าหมาย</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="เช่น เที่ยวญี่ปุ่น"
              className="w-full rounded-xl border border-[#EADBBF] bg-white px-3.5 py-2"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">ยอดเป้าหมาย (บาท)</label>
            <input
              type="number"
              min="1"
              step="0.01"
              required
              value={targetAmount}
              onChange={(e) => setTargetAmount(e.target.value)}
              placeholder="40000"
              className="w-full rounded-xl border border-[#EADBBF] bg-white px-3.5 py-2"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">กำหนดวัน</label>
            <input
              type="date"
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
              className="w-full rounded-xl border border-[#EADBBF] bg-white px-3.5 py-2"
            />
          </div>
          <button
            type="submit"
            className="sm:col-span-4 bg-[#B4272B] text-[#FFF3DC] rounded-full py-2.5 font-semibold hover:bg-[#861A1E] transition"
          >
            + สร้างเป้าหมายใหม่
          </button>
        </form>

        <div className="space-y-4">
          {loading ? (
            <p className="text-sm text-[#75625A]">กำลังโหลดเป้าหมาย…</p>
          ) : goals.length === 0 ? (
            <div className="bg-[#FFFDF8] border border-[#EADBBF] rounded-3xl p-6 text-sm text-[#75625A]">
              ยังไม่มีเป้าหมายการออม ลองสร้างเป้าหมายแรกด้านบนได้เลย
            </div>
          ) : (
            goals.map((g) => {
              const pct = g.targetAmount > 0 ? Math.min(100, (g.currentAmount / g.targetAmount) * 100) : 0;
              return (
                <div key={g.id} className="bg-[#FFFDF8] border border-[#EADBBF] rounded-3xl p-6 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-lg font-bold">
                      {g.name}{' '}
                      {g.isCompleted && (
                        <span className="ml-2 text-xs px-2.5 py-0.5 rounded-full bg-[#E9F0DF] text-[#55602B]">
                          ถึงเป้าแล้ว
                        </span>
                      )}
                    </h2>
                    <button
                      type="button"
                      onClick={() => handleDelete(g.id)}
                      className="text-xs text-[#861A1E] hover:underline"
                    >
                      ลบ
                    </button>
                  </div>
                  <div className="text-sm text-[#75625A]">
                    ฿{g.currentAmount.toLocaleString()} / ฿{g.targetAmount.toLocaleString()}
                    {g.deadline ? ` · กำหนด ${new Date(g.deadline).toLocaleDateString('th-TH')}` : ''}
                  </div>
                  <div className="h-3 bg-[#F0E2C6] rounded-full overflow-hidden">
                    <div className="h-full rounded-full bg-[#B4272B]" style={{ width: `${pct}%` }} />
                  </div>
                  {!g.isCompleted && (
                    <div className="flex gap-2 pt-1">
                      <input
                        type="number"
                        min="0.01"
                        step="0.01"
                        placeholder="จำนวนเงินที่เติม"
                        value={addAmounts[g.id] || ''}
                        onChange={(e) => setAddAmounts((prev) => ({ ...prev, [g.id]: e.target.value }))}
                        className="flex-1 rounded-xl border border-[#EADBBF] bg-white px-3.5 py-2 text-sm"
                      />
                      <button
                        type="button"
                        onClick={() => handleContribute(g.id)}
                        className="bg-[#B4272B] text-[#FFF3DC] rounded-full px-5 py-2 text-sm font-semibold hover:bg-[#861A1E]"
                      >
                        เติมเงินออม
                      </button>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </main>
    </div>
  );
}
