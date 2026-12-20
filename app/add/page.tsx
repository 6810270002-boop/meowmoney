"use client";

import { useEffect, useState, FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { MeowCat } from "@/components/MeowCat";

interface Category {
  id: string;
  name: string;
  type: "INCOME" | "EXPENSE";
  icon: string | null;
}

const DEFAULT_EXPENSE_CATS: Category[] = [
  { id: "default-exp-food", name: "อาหาร", type: "EXPENSE", icon: "🍜" },
  { id: "default-exp-trip", name: "เดินทาง", type: "EXPENSE", icon: "🚌" },
  { id: "default-exp-shop", name: "ช้อปปิ้ง", type: "EXPENSE", icon: "🛍️" },
  { id: "default-exp-home", name: "ที่พัก", type: "EXPENSE", icon: "🏠" },
  { id: "default-exp-fun", name: "บันเทิง", type: "EXPENSE", icon: "🍿" },
];

const DEFAULT_INCOME_CATS: Category[] = [
  { id: "default-inc-salary", name: "เงินเดือน", type: "INCOME", icon: "💰" },
  { id: "default-inc-bonus", name: "รายได้เสริม", type: "INCOME", icon: "✨" },
];

function getLocalTodayInputValue() {
  const now = new Date();
  const offsetMs = now.getTimezoneOffset() * 60 * 1000;
  return new Date(now.getTime() - offsetMs).toISOString().slice(0, 10);
}

export default function AddTransactionPage() {
  const router = useRouter();
  const [categories, setCategories] = useState<Category[]>([]);
  const [type, setType] = useState<"EXPENSE" | "INCOME">("EXPENSE");
  const [amount, setAmount] = useState("");
  const [categoryId, setCategoryId] = useState("default-exp-food");
  const [title, setTitle] = useState("");
  const [date, setDate] = useState("");
  const [touched, setTouched] = useState({ amount: false, date: false, title: false });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    setDate((prev) => prev || getLocalTodayInputValue());
  }, []);

  useEffect(() => {
    const loadCategories = async () => {
      try {
        const res = await fetch("/api/transactions", { cache: "no-store" });
        if (res.status === 401) {
          router.push("/login");
          return;
        }
        const data = await res.json();
        if (res.ok && Array.isArray(data.categories)) {
          setCategories(data.categories);
          const first = data.categories.find((c: Category) => c.type === "EXPENSE");
          if (first) setCategoryId(first.id);
        }
      } catch {
        setError("โหลดหมวดหมู่ไม่สำเร็จ");
      }
    };
    loadCategories();
  }, [router]);

  const filteredCats = (() => {
    const dbCats = categories.filter((c) => c.type === type);
    const defaults = type === "EXPENSE" ? DEFAULT_EXPENSE_CATS : DEFAULT_INCOME_CATS;
    const map = new Map<string, Category>();
    for (const c of defaults) map.set(c.name, c);
    for (const c of dbCats) map.set(c.name, c);
    return Array.from(map.values());
  })();

  // Real-time Validation
  const amountNum = Number(amount);
  const amountErr =
    amount.trim() === ""
      ? "กรุณากรอกจำนวนเงิน"
      : !Number.isFinite(amountNum) || amountNum <= 0
      ? "จำนวนเงินต้องมากกว่า 0"
      : amountNum > 100000000
      ? "จำนวนเงินต้องไม่เกิน 100,000,000"
      : "";
  const dateErr = !date ? "กรุณาเลือกวันที่" : "";
  const titleErr = title.length > 80 ? "รายละเอียดต้องไม่เกิน 80 ตัวอักษร" : "";
  const isFormValid = !amountErr && !dateErr && !titleErr && Boolean(categoryId);

  const handleTypeChange = (nextType: "EXPENSE" | "INCOME") => {
    setType(nextType);
    const dbFirst = categories.find((c) => c.type === nextType);
    if (dbFirst) {
      setCategoryId(dbFirst.id);
    } else {
      setCategoryId(
        nextType === "EXPENSE"
          ? DEFAULT_EXPENSE_CATS[0].id
          : DEFAULT_INCOME_CATS[0].id
      );
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setTouched({ amount: true, date: true, title: true });
    setError("");
    if (!isFormValid) return;

    setSubmitting(true);
    try {
      const selectedCat = filteredCats.find((c) => c.id === categoryId);
      const res = await fetch("/api/transactions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim() || selectedCat?.name || "รายการ",
          amount: amountNum,
          type,
          categoryId,
          note: title.trim() || null,
          date,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "บันทึกรายการไม่สำเร็จ");
        return;
      }
      router.push("/dashboard");
      router.refresh();
    } catch {
      setError("ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้");
    } finally {
      setSubmitting(false);
    }
  };

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" }).catch(() => {});
    router.push("/login");
  }

  const navItems = [
    { href: "/dashboard", label: "ภาพรวม", active: false },
    { href: "/add", label: "เพิ่ม", active: true },
    { href: "/history", label: "ประวัติ", active: false },
    { href: "/goals", label: "เป้าหมาย", active: false },
  ];

  return (
    <div className="min-h-dvh md:h-dvh w-full bg-[#B4272B] flex flex-col md:flex-row overflow-x-hidden">
      <aside className="hidden md:flex w-[92px] shrink-0 flex-col items-center py-5 px-2 text-[#FFF3DC] select-none">
        <Link href="/dashboard" className="mb-5">
          <MeowCat mood="interested" className="w-12 h-12 rounded-2xl bg-[#FFF3DC] p-1" />
        </Link>
        <nav className="flex flex-col items-center gap-1.5 w-full">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`w-[72px] py-2.5 rounded-2xl flex flex-col items-center text-xs font-medium transition ${
                item.active
                  ? "bg-[#FFF3DC] text-[#861A1E] font-semibold"
                  : "text-[#FFF3DC]/90 hover:bg-white/15"
              }`}
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <button
          type="button"
          onClick={handleLogout}
          className="mt-auto w-[72px] py-2.5 rounded-2xl text-xs font-medium text-[#FFF3DC]/90 hover:bg-white/15"
        >
          ออก
        </button>
      </aside>

      <main className="flex-1 min-w-0 bg-[#FFF6E6] md:rounded-l-[32px] p-5 sm:p-8 pb-24 md:pb-8 overflow-y-auto">
        <div className="max-w-3xl mx-auto space-y-6">
          <header>
            <p className="text-xs text-[#7A655C]">จดรายรับหรือรายจ่าย</p>
            <h1 className="text-2xl sm:text-3xl font-light text-[#2F2420]">
              <b className="font-semibold">เพิ่ม</b>รายการ
            </h1>
          </header>

          <form
            onSubmit={handleSubmit}
            noValidate
            className="bg-white rounded-[28px] p-5 sm:p-7 shadow-sm space-y-5"
          >
            {error && (
              <div
                role="alert"
                className="rounded-2xl bg-[#F7DEDB] px-4 py-3 text-sm text-[#861A1E] font-medium"
              >
                {error}
              </div>
            )}

            <div>
              <label className="block text-xs font-medium text-[#7A655C] mb-2">
                ประเภท
              </label>
              <div className="grid grid-cols-2 gap-1 p-1 rounded-full bg-[#F5E7CE]">
                <button
                  type="button"
                  onClick={() => handleTypeChange("EXPENSE")}
                  className={`py-2.5 rounded-full text-sm font-semibold transition ${
                    type === "EXPENSE"
                      ? "bg-white text-[#B4272B] shadow-sm"
                      : "text-[#7A655C]"
                  }`}
                >
                  รายจ่าย
                </button>
                <button
                  type="button"
                  onClick={() => handleTypeChange("INCOME")}
                  className={`py-2.5 rounded-full text-sm font-semibold transition ${
                    type === "INCOME"
                      ? "bg-white text-[#55602B] shadow-sm"
                      : "text-[#7A655C]"
                  }`}
                >
                  รายรับ
                </button>
              </div>
            </div>

            <div>
              <label
                htmlFor="amount"
                className="block text-xs font-medium text-[#7A655C] mb-2"
              >
                จำนวนเงิน (บาท)
              </label>
              <div
                className={`flex items-center bg-[#F5E7CE] rounded-2xl px-4 py-3 border-2 transition ${
                  touched.amount && amountErr ? "border-[#B4272B]" : "border-transparent"
                }`}
              >
                <span className="text-2xl font-light text-[#7A655C] mr-2">฿</span>
                <input
                  id="amount"
                  type="number"
                  min="0.01"
                  step="any"
                  value={amount}
                  onChange={(e) => {
                    setAmount(e.target.value);
                    setTouched((t) => ({ ...t, amount: true }));
                  }}
                  onBlur={() => setTouched((t) => ({ ...t, amount: true }))}
                  placeholder="0"
                  aria-invalid={Boolean(touched.amount && amountErr)}
                  className="w-full bg-transparent text-3xl font-semibold text-[#2F2420] outline-none tabular-nums"
                />
              </div>
              {touched.amount && amountErr && (
                <p className="mt-1.5 text-xs text-[#B4272B] font-medium">{amountErr}</p>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="category"
                  className="block text-xs font-medium text-[#7A655C] mb-2"
                >
                  หมวดหมู่
                </label>
                <select
                  id="category"
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  className="w-full bg-[#F5E7CE] rounded-2xl px-4 py-3 text-sm text-[#2F2420] outline-none"
                >
                  {filteredCats.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="date"
                  className="block text-xs font-medium text-[#7A655C] mb-2"
                >
                  วันที่
                </label>
                <input
                  id="date"
                  type="date"
                  value={date}
                  onChange={(e) => {
                    setDate(e.target.value);
                    setTouched((t) => ({ ...t, date: true }));
                  }}
                  onBlur={() => setTouched((t) => ({ ...t, date: true }))}
                  aria-invalid={Boolean(touched.date && dateErr)}
                  className={`w-full bg-[#F5E7CE] rounded-2xl px-4 py-3 text-sm text-[#2F2420] outline-none border-2 transition ${
                    touched.date && dateErr ? "border-[#B4272B]" : "border-transparent"
                  }`}
                />
                {touched.date && dateErr && (
                  <p className="mt-1.5 text-xs text-[#B4272B] font-medium">{dateErr}</p>
                )}
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <label
                  htmlFor="title"
                  className="block text-xs font-medium text-[#7A655C]"
                >
                  รายละเอียด
                </label>
                <span className="text-[11px] text-[#7A655C] tabular-nums">
                  {title.length}/80
                </span>
              </div>
              <input
                id="title"
                type="text"
                maxLength={80}
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  setTouched((t) => ({ ...t, title: true }));
                }}
                placeholder="เช่น ข้าวมันไก่"
                className={`w-full bg-[#F5E7CE] rounded-2xl px-4 py-3 text-sm text-[#2F2420] outline-none border-2 transition ${
                  touched.title && titleErr ? "border-[#B4272B]" : "border-transparent"
                }`}
              />
              {touched.title && titleErr && (
                <p className="mt-1.5 text-xs text-[#B4272B] font-medium">{titleErr}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={submitting || !isFormValid}
              className="w-full py-3.5 rounded-full bg-[#B4272B] text-[#FFF3DC] font-semibold shadow-[0_4px_0_#861A1E] hover:-translate-y-0.5 transition disabled:opacity-50 disabled:hover:translate-y-0"
            >
              {submitting ? "กำลังบันทึก..." : "บันทึกรายการ"}
            </button>
          </form>
        </div>
      </main>

      <nav className="md:hidden fixed inset-x-0 bottom-0 z-30 bg-[#B4272B] text-[#FFF3DC] flex items-center justify-around px-2 py-2">
        {navItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={`px-3 py-1.5 rounded-xl text-xs font-medium ${
              item.active
                ? "bg-[#FFF3DC] text-[#861A1E] font-semibold"
                : "text-[#FFF3DC]/90"
            }`}
          >
            {item.label}
          </Link>
        ))}
        <button type="button" onClick={handleLogout} className="px-3 py-1.5 text-xs">
          ออก
        </button>
      </nav>
    </div>
  );
}
