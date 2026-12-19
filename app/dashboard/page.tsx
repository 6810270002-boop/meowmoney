'use client';

import { useEffect, useState, FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

type Mood = 'interested' | 'sad' | 'angry' | 'happy';

interface DashboardData {
  user: { id: string; name: string; email: string };
  summary: {
    totalIncome: number;
    totalExpense: number;
    balance: number;
    totalBudget: number;
    budgetPercent: number;
  };
  mood: Mood;
  budgets: {
    id: string;
    categoryName: string;
    icon: string;
    budgetAmount: number;
    spentAmount: number;
  }[];
  savingsGoals: {
    id: string;
    title: string;
    currentAmount: number;
    targetAmount: number;
    isCompleted: boolean;
  }[];
  recentTransactions: {
    id: string;
    type: string;
    amount: number;
    description: string;
    categoryName: string;
    icon: string;
    date: string;
  }[];
}

interface ExpenseCategory {
  id: string;
  name: string;
  icon: string | null;
}

const MOOD_INFO: Record<Mood, { label: string; msg: string; bg: string }> = {
  interested: { label: 'สนใจ', msg: 'การเงินยังดีอยู่ จดต่อไปนะ!', bg: 'bg-[#F6E8CC]' },
  sad: { label: 'เศร้า', msg: 'ใกล้เต็มงบแล้ว ระวังหน่อยนะ…', bg: 'bg-[#FBE6D4]' },
  angry: { label: 'โกรธ', msg: 'ใช้เกินงบแล้ว! หยุดก่อนเหมียว!', bg: 'bg-[#F7DEDB]' },
  happy: { label: 'ดีใจ', msg: 'เย้! ออมเงินถึงเป้าหมายแล้ว!', bg: 'bg-[#E9F0DF]' },
};

function SandCat({ mood = 'interested', className = '' }: { mood?: Mood; className?: string }) {
  const ink = '#3B3622';
  const tan = '#E2C79B';
  const earTilt = { interested: 0, happy: 0, sad: 11, angry: 16 }[mood];

  return (
    <svg viewBox="0 0 200 190" className={className} xmlns="http://www.w3.org/2000/svg">
      <g transform={`rotate(${-earTilt} 50 70)`}>
        <polygon points="26,86 18,22 84,52" fill="#F4E2BF" />
        <polygon points="33,78 27,38 70,56" fill="#FFF6E4" />
        <path d="M17 23 Q29 17 46 31 Q31 28 23 38Z" fill={ink} opacity=".85" />
      </g>
      <g transform="translate(200 0) scale(-1 1)">
        <g transform={`rotate(${-earTilt} 50 70)`}>
          <polygon points="26,86 18,22 84,52" fill="#F4E2BF" />
          <polygon points="33,78 27,38 70,56" fill="#FFF6E4" />
          <path d="M17 23 Q29 17 46 31 Q31 28 23 38Z" fill={ink} opacity=".85" />
        </g>
      </g>
      <path d="M34 142 C26 160 16 176 6 186 C30 184 58 178 78 168Z" fill="#F4E2BF" />
      <ellipse cx="100" cy="108" rx="84" ry="66" fill="#F4E2BF" />
      <path d="M20 118 Q45 103 72 114 M32 143 Q44 133 62 134 M180 118 Q155 103 128 114 M168 143 Q156 133 138 134" stroke={tan} strokeWidth="8" fill="none" strokeLinecap="round" />
      <path d="M102 46 C106 30 122 22 140 20 C134 36 120 46 102 46Z" fill="#4D4A2E" />
      <ellipse cx="100" cy="141" rx="25" ry="17" fill="#FFF8EA" />

      {mood === 'interested' && (
        <>
          <ellipse cx="72" cy="108" rx="8" ry="9.5" fill={ink} />
          <ellipse cx="128" cy="108" rx="8" ry="9.5" fill={ink} />
          <circle cx="74.6" cy="104.5" r="2.8" fill="#fff" />
          <circle cx="130.6" cy="104.5" r="2.8" fill="#fff" />
        </>
      )}
      {mood === 'happy' && (
        <path d="M61 112 Q72 95 83 112 M117 112 Q128 95 139 112" stroke={ink} strokeWidth="5" fill="none" strokeLinecap="round" />
      )}
      {mood === 'sad' && (
        <>
          <path d="M61 106 Q72 101 83 109 Q80 119 70 119 Q62 117 61 106Z" fill={ink} />
          <path d="M139 106 Q128 101 117 109 Q120 119 130 119 Q138 117 139 106Z" fill={ink} />
        </>
      )}
      {mood === 'angry' && (
        <>
          <ellipse cx="73" cy="110" rx="8" ry="6.5" fill={ink} />
          <ellipse cx="127" cy="110" rx="8" ry="6.5" fill={ink} />
          <path d="M58 90 L87 102 M142 90 L113 102" stroke={ink} strokeWidth="5.5" fill="none" strokeLinecap="round" />
        </>
      )}
      <path d="M94 133 Q100 130 106 133 Q103 140 100 141 Q97 140 94 133Z" fill={ink} />
      {mood === 'interested' && <path d="M92 146 Q96 151 100 146 Q104 151 108 146" stroke={ink} strokeWidth="3" fill="none" strokeLinecap="round" />}
      {mood === 'happy' && <path d="M89 143 Q100 160 111 143Z" fill="#D9605F" stroke={ink} strokeWidth="3" />}
      {mood === 'sad' && <path d="M91 150 Q100 141 109 150" stroke={ink} strokeWidth="3" fill="none" strokeLinecap="round" />}
      {mood === 'angry' && <path d="M90 150 L95 143 L100 150 L105 143 L110 150" stroke={ink} strokeWidth="3" fill="none" strokeLinecap="round" />}
    </svg>
  );
}

export default function DashboardPage() {
  const router = useRouter();
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // State สำหรับตั้งงบประมาณรายหมวด
  const [showBudgetForm, setShowBudgetForm] = useState(false);
  const [expCategories, setExpCategories] = useState<ExpenseCategory[]>([]);
  const [budgetCatId, setBudgetCatId] = useState('');
  const [budgetLimit, setBudgetLimit] = useState('');
  const [budgetMsg, setBudgetMsg] = useState('');
  const [savingBudget, setSavingBudget] = useState(false);

  const loadDashboard = async () => {
    try {
      const res = await fetch('/api/dashboard');
      if (res.status === 401) {
        router.push('/login');
        return;
      }
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || 'โหลดข้อมูลไม่สำเร็จ');
        return;
      }
      setData(json);
    } catch {
      setError('ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, [router]);

  const openBudgetForm = async () => {
    setBudgetMsg('');
    setShowBudgetForm((prev) => !prev);
    if (expCategories.length === 0) {
      const res = await fetch('/api/budgets');
      if (res.ok) {
        const json = await res.json();
        const cats: ExpenseCategory[] = json.categories || [];
        setExpCategories(cats);
        if (cats.length > 0) setBudgetCatId(cats[0].id);
      }
    }
  };

  const handleSaveBudget = async (e: FormEvent) => {
    e.preventDefault();
    setSavingBudget(true);
    setBudgetMsg('');
    try {
      const res = await fetch('/api/budgets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          categoryId: budgetCatId,
          limit: Number(budgetLimit),
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setBudgetMsg(json.error || 'บันทึกงบประมาณไม่สำเร็จ');
        return;
      }
      setBudgetLimit('');
      setShowBudgetForm(false);
      await loadDashboard();
    } catch {
      setBudgetMsg('ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้');
    } finally {
      setSavingBudget(false);
    }
  };

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/login');
    router.refresh();
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FBF3E2] grid place-items-center text-[#75625A]">
        กำลังโหลดข้อมูลของน้องแมว…
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="min-h-screen bg-[#FBF3E2] grid place-items-center p-6 text-center">
        <div className="bg-[#FFFDF8] border border-[#EADBBF] rounded-3xl p-8 max-w-md w-full space-y-4">
          <p className="text-[#861A1E] font-medium">{error || 'ไม่พบข้อมูล'}</p>
          <button
            type="button"
            onClick={() => router.push('/login')}
            className="bg-[#B4272B] text-[#FFF3DC] px-6 py-2.5 rounded-full font-semibold"
          >
            กลับไปหน้าเข้าสู่ระบบ
          </button>
        </div>
      </div>
    );
  }

  const moodInfo = MOOD_INFO[data.mood];

  return (
    <div className="min-h-screen bg-[#FBF3E2] text-[#2F2420] pb-16">
      {/* แถบเมนูด้านบน */}
      <header className="bg-[#B4272B] text-[#FFF3DC] px-6 py-4">
        <div className="max-w-5xl mx-auto flex items-center justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-2.5">
            <SandCat mood="interested" className="w-9 h-8" />
            <b className="text-xl font-bold">MeowMoney</b>
          </div>
          <nav className="flex items-center gap-2 sm:gap-3 text-sm">
            <Link href="/add" className="px-3 py-1.5 rounded-full hover:bg-[#861A1E] transition">
              เพิ่มรายการ
            </Link>
            <Link href="/history" className="px-3 py-1.5 rounded-full hover:bg-[#861A1E] transition">
              ประวัติ
            </Link>
            <Link href="/goals" className="px-3 py-1.5 rounded-full hover:bg-[#861A1E] transition">
              เป้าหมายออม
            </Link>
            <span className="hidden md:inline opacity-90 pl-2">สวัสดี, {data.user.name}</span>
            <button
              type="button"
              onClick={handleLogout}
              className="border border-[#FFF3DC]/40 rounded-full px-4 py-1.5 hover:bg-[#861A1E] transition"
            >
              ออกจากระบบ
            </button>
          </nav>
        </div>
      </header>

      <main className="max-w-5xl mx-auto p-6 space-y-6">
        {/* การ์ดน้องแมวทราย */}
        <section className={`${moodInfo.bg} border border-[#EADBBF] rounded-3xl p-6 flex flex-col sm:flex-row items-center gap-5`}>
          <SandCat mood={data.mood} className="w-28 h-auto shrink-0" />
          <div className="text-center sm:text-left flex-1">
            <span className="inline-block text-xs font-semibold px-3 py-1 rounded-full bg-white/70 text-[#2F2420] mb-2">
              อารมณ์น้องแมว: {moodInfo.label}
            </span>
            <h1 className="text-2xl font-bold">{moodInfo.msg}</h1>
            <p className="text-sm text-[#75625A] mt-1">
              ใช้ไปแล้ว {data.summary.budgetPercent}% ของงบประมาณเดือนนี้
            </p>
          </div>
          <Link
            href="/add"
            className="bg-[#B4272B] text-[#FFF3DC] rounded-full px-6 py-3 font-semibold hover:bg-[#861A1E] transition shrink-0"
          >
            + เพิ่มรายการ
          </Link>
        </section>

        {/* สรุปยอดคงเหลือ / รายรับ / รายจ่าย */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-[#FFFDF8] border border-[#EADBBF] rounded-2xl p-5">
            <div className="text-sm text-[#75625A]">คงเหลือเดือนนี้</div>
            <div className="text-3xl font-bold mt-1">฿{data.summary.balance.toLocaleString()}</div>
          </div>
          <div className="bg-[#FFFDF8] border border-[#EADBBF] rounded-2xl p-5">
            <div className="text-sm text-[#75625A]">รายรับ</div>
            <div className="text-3xl font-bold text-[#55602B] mt-1">+฿{data.summary.totalIncome.toLocaleString()}</div>
          </div>
          <div className="bg-[#FFFDF8] border border-[#EADBBF] rounded-2xl p-5">
            <div className="text-sm text-[#75625A]">รายจ่าย</div>
            <div className="text-3xl font-bold text-[#B4272B] mt-1">−฿{data.summary.totalExpense.toLocaleString()}</div>
          </div>
        </section>

        {/* งบประมาณ + เป้าหมายออม */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-[#FFFDF8] border border-[#EADBBF] rounded-3xl p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-lg font-bold">งบประมาณรายหมวด</h2>
              <button
                type="button"
                onClick={openBudgetForm}
                className="text-xs font-semibold border border-[#EADBBF] rounded-full px-3 py-1 hover:border-[#B4272B] transition"
              >
                {showBudgetForm ? 'ปิดฟอร์ม' : 'ตั้งงบประมาณ'}
              </button>
            </div>

            {showBudgetForm && (
              <form onSubmit={handleSaveBudget} className="bg-[#F6E8CC] rounded-2xl p-4 space-y-3">
                {budgetMsg && (
                  <p className="text-xs text-[#861A1E] font-medium">{budgetMsg}</p>
                )}
                <select
                  required
                  value={budgetCatId}
                  onChange={(e) => setBudgetCatId(e.target.value)}
                  className="w-full rounded-xl border border-[#EADBBF] bg-white px-3 py-2 text-sm"
                >
                  {expCategories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.icon || '💰'} {c.name}
                    </option>
                  ))}
                </select>
                <div className="flex gap-2">
                  <input
                    type="number"
                    min="1"
                    step="0.01"
                    required
                    placeholder="วงเงินงบ (บาท)"
                    value={budgetLimit}
                    onChange={(e) => setBudgetLimit(e.target.value)}
                    className="flex-1 rounded-xl border border-[#EADBBF] bg-white px-3 py-2 text-sm"
                  />
                  <button
                    type="submit"
                    disabled={savingBudget || !budgetCatId}
                    className="bg-[#B4272B] text-[#FFF3DC] rounded-full px-4 py-2 text-sm font-semibold hover:bg-[#861A1E] disabled:opacity-60"
                  >
                    {savingBudget ? 'บันทึก…' : 'บันทึก'}
                  </button>
                </div>
              </form>
            )}

            {data.budgets.length === 0 ? (
              <p className="text-sm text-[#75625A]">ยังไม่ได้ตั้งงบประมาณเดือนนี้</p>
            ) : (
              data.budgets.map((b) => {
                const pct = b.budgetAmount > 0 ? Math.min(100, (b.spentAmount / b.budgetAmount) * 100) : 0;
                const over = b.spentAmount > b.budgetAmount;
                return (
                  <div key={b.id}>
                    <div className="flex justify-between text-sm mb-1.5">
                      <span>
                        {b.icon} {b.categoryName}{' '}
                        {over && <span className="ml-1 text-xs px-2 py-0.5 rounded-full bg-[#F7DEDB] text-[#861A1E]">เกินงบ</span>}
                      </span>
                      <span className="text-[#75625A]">
                        ฿{b.spentAmount.toLocaleString()} / ฿{b.budgetAmount.toLocaleString()}
                      </span>
                    </div>
                    <div className="h-2.5 bg-[#F0E2C6] rounded-full overflow-hidden">
                      <div className={`h-full rounded-full ${over ? 'bg-[#861A1E]' : 'bg-[#B4272B]'}`} style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })
            )}
          </div>

          <div className="bg-[#FFFDF8] border border-[#EADBBF] rounded-3xl p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-lg font-bold">เป้าหมายการออม</h2>
              <Link href="/goals" className="text-xs font-semibold text-[#B4272B] hover:underline">
                จัดการทั้งหมด →
              </Link>
            </div>
            {data.savingsGoals.length === 0 ? (
              <p className="text-sm text-[#75625A]">ยังไม่มีเป้าหมายการออม</p>
            ) : (
              data.savingsGoals.map((g) => {
                const pct = g.targetAmount > 0 ? Math.min(100, (g.currentAmount / g.targetAmount) * 100) : 0;
                return (
                  <div key={g.id}>
                    <div className="flex justify-between text-sm mb-1.5">
                      <span>
                        {g.title}{' '}
                        {g.isCompleted && (
                          <span className="ml-1 text-xs px-2 py-0.5 rounded-full bg-[#E9F0DF] text-[#55602B]">
                            ถึงเป้าแล้ว
                          </span>
                        )}
                      </span>
                      <span className="text-[#75625A]">
                        ฿{g.currentAmount.toLocaleString()} / ฿{g.targetAmount.toLocaleString()}
                      </span>
                    </div>
                    <div className="h-2.5 bg-[#F0E2C6] rounded-full overflow-hidden">
                      <div className="h-full rounded-full bg-[#D8B98B]" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </section>

        {/* รายการล่าสุด */}
        <section className="bg-[#FFFDF8] border border-[#EADBBF] rounded-3xl p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-lg font-bold">รายการล่าสุด</h2>
            <Link href="/history" className="text-xs font-semibold text-[#B4272B] hover:underline">
              ดูทั้งหมด →
            </Link>
          </div>
          {data.recentTransactions.length === 0 ? (
            <p className="text-sm text-[#75625A]">ยังไม่มีรายการรายรับรายจ่าย ลองกด “+ เพิ่มรายการ” ได้เลย</p>
          ) : (
            <div className="divide-y divide-[#EADBBF]/60">
              {data.recentTransactions.map((t) => (
                <div key={t.id} className="py-3 flex items-center gap-3">
                  <span className="w-10 h-10 rounded-full bg-[#F6E8CC] grid place-items-center text-lg">{t.icon}</span>
                  <div className="flex-1">
                    <div className="font-medium">{t.description}</div>
                    <div className="text-xs text-[#75625A]">
                      {t.categoryName} · {new Date(t.date).toLocaleDateString('th-TH')}
                    </div>
                  </div>
                  <div className={`font-semibold ${t.type === 'INCOME' ? 'text-[#55602B]' : 'text-[#B4272B]'}`}>
                    {t.type === 'INCOME' ? '+' : '−'}฿{t.amount.toLocaleString()}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
