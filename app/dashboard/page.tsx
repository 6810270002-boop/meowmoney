"use client";
import React, { useState } from "react";
type CatMood = "INTERESTED" | "HAPPY" | "SAD" | "ANGRY";
type TxType = "INCOME" | "EXPENSE";
interface TransactionItem {
  id: string;
  title: string;
  category: string;
  amount: number;
  type: TxType;
  date: string;
}
interface SavingsGoalItem {
  id: string;
  name: string;
  currentAmount: number;
  targetAmount: number;
}
interface BudgetItem {
  id: string;
  category: string;
  spent: number;
  limit: number;
}
const MOOD_CONFIG: Record<
  CatMood,
  { label: string; badge: string; message: string; face: string }
> = {
  HAPPY: {
    label: "แฮปปี ้สุดๆ",
    badge: "bg-amber-100 text-amber-800 border-amber-300",
    message: "คุมงบดีมำกเลย เหมียว! มีเงินเหลือเก็บตำมเป้ำด้วยนะ",
    face: "( =^･ω･^= )♡",
  },
  INTERESTED: {
    label: "สนใจเป้ำหมำย",
    badge: "bg-orange-100 text-orange-800 border-orange-300",
    message: "กำลังเล็งเป้ำหมำยกำรออมอยู ่ล่ะ สู ้ๆ นะเหมียว!",
    face: "( =^･ｪ･^= )?",
  },
  SAD: {
    label: "เริ ่มออกนอกลู ่นิดหน่อย",
    badge: "bg-rose-100 text-rose-800 border-rose-300",
    message: "งบเริ ่มตึงๆ แล้วนะ ลองชะลอค่ำใช้จ่ำยที ่ไม่จำเป็นดูไหม",
    face: "( =;ω;= )",
  },
  ANGRY: {
    label: "เกินงบแล้วนะ!",
    badge: "bg-red-100 text-red-800 border-red-300",
    message: "เหมียวแง้ว! รำยจ่ำยเกินงบที ่ตั ้งไว้แล้ว รีบเบรกด่วน!",
    face: "( >`ω´< )#",
  },
};
export default function MeowMoneyDashboard() {
  const [transactions, setTransactions] = useState<TransactionItem[]>([
    {
      id: "1",
      title: "ค่ำอำหำรกลำงวัน",
      category: "อำหำร",
      amount: 85,
      type: "EXPENSE",
      date: "วันนี้",
    },
    {
      id: "2",
      title: "เงินเดือน / รำยรับเสริม",
      category: "รำยรับ",
      amount: 4500,
      type: "INCOME",
      date: "เมื ่อวำน",
    },
    {
      id: "3",
      title: "ค่ำรถเดินทำง",
      category: "เดินทำง",
      amount: 60,
      type: "EXPENSE",
      date: "เมื ่อวำน",
    },
  ]);
  const [goals, setGoals] = useState<SavingsGoalItem[]>([
    {
      id: "g1",
      name: "ออมฉุกเฉินน้องแมว",
      currentAmount: 2200,
      targetAmount: 5000,
    },
    {
      id: "g2",
      name: "อัปเกรดอุปกรณ์ทำงำน",
      currentAmount: 3500,
      targetAmount: 10000,
    },
  ]);
  const [budgets, setBudgets] = useState<BudgetItem[]>([
    { id: "b1", category: "อำหำร", spent: 1450, limit: 2500 },
    { id: "b2", category: "เดินทำง", spent: 620, limit: 1000 },
    { id: "b3", category: "ช้อปปิ ้ง", spent: 950, limit: 1200 },
  ]);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("อำหำร");
  const [amount, setAmount] = useState("");
  const [type, setType] = useState<TxType>("EXPENSE");
  const totalIncome = transactions
    .filter((t) => t.type === "INCOME")
    .reduce((acc, t) => acc + t.amount, 0);
  const totalExpense = transactions
    .filter((t) => t.type === "EXPENSE")
    .reduce((acc, t) => acc + t.amount, 0);
  const balance = totalIncome - totalExpense;
  const totalBudgetLimit = budgets.reduce((acc, b) => acc + b.limit, 0);
  const totalBudgetSpent = budgets.reduce((acc, b) => acc + b.spent, 0);
  const derivedMood: CatMood = (() => {
    if (totalBudgetLimit > 0 && totalBudgetSpent > totalBudgetLimit) {
      return "ANGRY";
    }
    if (totalBudgetLimit > 0 && totalBudgetSpent / totalBudgetLimit >= 0.8) {
      return "SAD";
    }
    if (goals.length > 0 && balance > 0) {
      return "HAPPY";
    }
    return "INTERESTED";
  })();
  const moodInfo = MOOD_CONFIG[derivedMood];
  const handleAddTransaction = (e: React.FormEvent) => {
    e.preventDefault();
    const numericAmount = Number(amount);
    if (!title.trim() || !numericAmount || numericAmount <= 0) return;
    const newTx: TransactionItem = {
      id: String(Date.now()),
      title: title.trim(),
      category,
      amount: numericAmount,
      type,
      date: "วันนี้",
    };
    setTransactions((prev) => [newTx, ...prev]);
    if (type === "EXPENSE") {
      setBudgets((prev) =>
        prev.map((b) =>
          b.category === category ? { ...b, spent: b.spent + numericAmount } : b
        )
      );
    }
    setTitle("");
    setAmount("");
  };
  const handleDepositGoal = (goalId: string, addAmt: number) => {
    setGoals((prev) =>
      prev.map((g) =>
        g.id === goalId
          ? {
              ...g,
              currentAmount: Math.min(g.targetAmount, g.currentAmount + addAmt),
            }
          : g
      )
    );
  };
  return (
    <div className="min-h-screen bg-[#FFF7F0] text-[#4A2E24]">
      <header className="border-b border-[#F3D5C0] bg-[#FFE8D6]/80 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#FF8C61] text-lg font-bold 
text-white shadow-sm">
              MM
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-[#3D2218]">
                MeowMoney
              </h1>
              <p className="text-xs text-[#8C5A46]">
                Money Cat Personal Finance Dashboard
              </p>
            </div>
          </div>
          <span
            className={`rounded-full border px-3.5 py-1 text-xs font-semibold ${moodInfo.badge}`}
          >
            Mood: {moodInfo.label}
          </span>
        </div>
      </header>
      <main className="mx-auto max-w-6xl space-y-6 px-4 py-6">
        <section className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="rounded-3xl border border-[#F3D5C0] bg-linear-to-br from-[#FFE3CC] to-[#FFD1B3] p-6 
shadow-sm lg:col-span-1">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-[#9E472A]">
                Money Cat Status
              </span>
              <span className="rounded-full bg-white/80 px-2.5 py-0.5 text-xs font-semibold text-[#7A3821]">
                {derivedMood}
              </span>
            </div>
            <div className="my-5 flex flex-col items-center justify-center rounded-2xl bg-white/75 py-6 text
center shadow-inner">
              <div className="text-2xl font-extrabold text-[#FF6B3D]">
                {moodInfo.face}
              </div>
              <p className="mt-2 text-sm font-semibold text-[#4A2E24]">
                {moodInfo.label}
              </p>
            </div>
            <p className="text-sm leading-relaxed text-[#5C3627]">
              {moodInfo.message}
            </p>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 lg:col-span-2">
            <div className="flex flex-col justify-between rounded-3xl border border-[#F3D5C0] bg-white p-5 shadow
sm">
              <span className="text-xs font-medium text-[#8C5A46]">
                เงินคงเหลือสุทธิ
              </span>
              <div className="my-2 text-2xl font-bold text-[#3D2218]">
                ฿{balance.toLocaleString()}
              </div>
              <span className="text-xs text-[#A67563]">
                อัปเดตตำมรำยกำรล่ำสุด
              </span>
            </div>
            <div className="flex flex-col justify-between rounded-3xl border border-[#F3D5C0] bg-white p-5 shadow
sm">
              <span className="text-xs font-medium text-[#8C5A46]">
                รำยรับรวม
              </span>
              <div className="my-2 text-2xl font-bold text-emerald-600">
                +฿{totalIncome.toLocaleString()}
              </div>
              <span className="text-xs text-emerald-700/70">
                กระแสเงินเข้ำทั ้งหมด
              </span>
            </div>
            <div className="flex flex-col justify-between rounded-3xl border border-[#F3D5C0] bg-white p-5 shadow
sm">
              <span className="text-xs font-medium text-[#8C5A46]">
                รำยจ่ำยรวม
              </span>
              <div className="my-2 text-2xl font-bold text-[#E85D3F]">
                -฿{totalExpense.toLocaleString()}
              </div>
              <span className="text-xs text-[#A67563]">
                ใช้งบไปแล้ว ฿{totalBudgetSpent.toLocaleString()} / ฿
                {totalBudgetLimit.toLocaleString()}
              </span>
            </div>
            <form
              onSubmit={handleAddTransaction}
              className="rounded-3xl border border-[#F3D5C0] bg-white p-5 shadow-sm sm:col-span-3"
            >
              <h2 className="mb-3 text-sm font-bold text-[#3D2218]">
                บันทึกรำยรับ - รำยจ่ำยด่วน
              </h2>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-5">
                <select
                  value={type}
                  onChange={(e) => setType(e.target.value as TxType)}
                  className="rounded-xl border border-[#EBC7AE] bg-[#FFF9F5] px-3 py-2 text-sm outline-none 
focus:border-[#FF7A4D]"
                >
                  <option value="EXPENSE">รำยจ่ำย</option>
                  <option value="INCOME">รำยรับ</option>
                </select>
                <input
                  type="text"
                  placeholder="ชื ่อรำยกำร เช่น ข้ำวมันไก่"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="rounded-xl border border-[#EBC7AE] bg-[#FFF9F5] px-3 py-2 text-sm outline-none 
focus:border-[#FF7A4D] sm:col-span-2"
                />
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="rounded-xl border border-[#EBC7AE] bg-[#FFF9F5] px-3 py-2 text-sm outline-none 
focus:border-[#FF7A4D]"
                >
                  <option value="อำหำร">อำหำร</option>
                  <option value="เดินทำง">เดินทำง</option>
                  <option value="ช้อปปิ ้ง">ช้อปปิ ้ง</option>
                  <option value="รำยรับ">รำยรับ</option>
                </select>
                <div className="flex gap-2">
                  <input
                    type="number"
                    placeholder="จำนวนเงิน"
                    min="1"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="w-full rounded-xl border border-[#EBC7AE] bg-[#FFF9F5] px-3 py-2 text-sm outline
none focus:border-[#FF7A4D]"
                  />
                  <button
                    type="submit"
                    className="shrink-0 rounded-xl bg-[#FF7A4D] px-4 py-2 text-sm font-semibold text-white 
transition hover:bg-[#F26436]"
                  >
                    บันทึก
                  </button>
                </div>
              </div>
            </form>
          </div>
        </section>
        <section className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="rounded-3xl border border-[#F3D5C0] bg-white p-6 shadow-sm lg:col-span-2">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-base font-bold text-[#3D2218]">
                รำยกำรล่ำสุด
              </h2>
              <span className="text-xs text-[#8C5A46]">
                {transactions.length} รำยกำร
              </span>
            </div>
            <div className="divide-y divide-[#F9E6D8]">
              {transactions.map((tx) => (
                <div
                  key={tx.id}
                  className="flex items-center justify-between py-3"
                >
                  <div>
                    <p className="text-sm font-semibold text-[#3D2218]">
                      {tx.title}
                    </p>
                    <p className="text-xs text-[#9C6B58]">
                      {tx.category} • {tx.date}
                    </p>
                  </div>
                  <span
                    className={`text-sm font-bold ${
                      tx.type === "INCOME"
                        ? "text-emerald-600"
                        : "text-[#E85D3F]"
                    }`}
                  >
                    {tx.type === "INCOME" ? "+" : "-"}฿
                    {tx.amount.toLocaleString()}
                  </span>
                </div>
              ))}
            </div>
          </div>
          <div className="space-y-6">
            <div className="rounded-3xl border border-[#F3D5C0] bg-white p-6 shadow-sm">
              <h2 className="mb-4 text-base font-bold text-[#3D2218]">
                เป้ำหมำยกำรออม
              </h2>
              <div className="space-y-4">
                {goals.map((goal) => {
                  const pct = Math.min(
                    100,
                    Math.round((goal.currentAmount / goal.targetAmount) * 100)
                  );
                  return (
                    <div
                      key={goal.id}
                      className="rounded-2xl bg-[#FFF8F3] p-3.5"
                    >
                      <div className="mb-1 flex items-center justify-between text-xs font-semibold">
                        <span>{goal.name}</span>
                        <span className="text-[#FF7A4D]">{pct}%</span>
                      </div>
                      <div className="mb-2 h-2 w-full overflow-hidden rounded-full bg-[#F5DEC9]">
                        <div
                          className="h-full rounded-full bg-[#FF7A4D] transition-all"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <div className="flex items-center justify-between text-[11px] text-[#8C5A46]">
                        <span>
                          ฿{goal.currentAmount.toLocaleString()} / ฿
                          {goal.targetAmount.toLocaleString()}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleDepositGoal(goal.id, 200)}
                          className="rounded-lg bg-[#FFE3CC] px-2 py-1 font-semibold text-[#8C3B1E] hover:bg
[#FFD0AD]"
                        >
                          +฿200
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
            <div className="rounded-3xl border border-[#F3D5C0] bg-white p-6 shadow-sm">
              <h2 className="mb-4 text-base font-bold text-[#3D2218]">
                งบประมำณรำยหมวด
              </h2>
              <div className="space-y-3.5">
                {budgets.map((b) => {
                  const pct = Math.min(
                    100,
                    Math.round((b.spent / b.limit) * 100)
                  );
                  const isOver = b.spent > b.limit;
                  return (
                    <div key={b.id}>
                      <div className="mb-1 flex justify-between text-xs">
                        <span className="font-semibold">{b.category}</span>
                        <span
                          className={
                            isOver
                              ? "font-bold text-red-600"
                              : "text-[#8C5A46]"
                          }
                        >
                          ฿{b.spent.toLocaleString()} / ฿
                          {b.limit.toLocaleString()}
                        </span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-[#F5DEC9]">
                        <div
                          className={`h-full rounded-full transition-all ${
                            isOver ? "bg-red-500" : "bg-[#FF9A76]"
                          }`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}