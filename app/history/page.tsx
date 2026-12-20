"use client";

import { useCallback, useEffect, useState, FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { MeowCat } from "@/components/MeowCat";

interface Category {
  id: string;
  name: string;
  type: "INCOME" | "EXPENSE";
  icon: string | null;
}

interface TransactionItem {
  id: string;
  title: string;
  amount: number;
  type: "INCOME" | "EXPENSE";
  note: string | null;
  date: string;
  categoryId: string;
  categoryName: string;
  icon: string;
}

function formatThaiDate(dateStr: string) {
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString("th-TH", {
    day: "numeric",
    month: "short",
    year: "2-digit",
  });
}

export default function HistoryPage() {
  const router = useRouter();
  const [transactions, setTransactions] = useState<TransactionItem[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [filterType, setFilterType] = useState<"ALL" | "INCOME" | "EXPENSE">("ALL");
  const [filterCat, setFilterCat] = useState<string>("ALL");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [editing, setEditing] = useState<TransactionItem | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editAmount, setEditAmount] = useState("");
  const [editCategoryId, setEditCategoryId] = useState("");
  const [editNote, setEditNote] = useState("");
  const [editTouched, setEditTouched] = useState({
    title: false,
    amount: false,
    note: false,
  });
  const [saving, setSaving] = useState(false);

  // Real-time Validation (Modal แก้ไขรายการ)
  const editTitleErr =
    editTitle.trim().length === 0
      ? "กรุณากรอกชื่อรายการ"
      : editTitle.trim().length > 80
      ? "ชื่อรายการต้องไม่เกิน 80 ตัวอักษร"
      : "";
  const editAmountNum = Number(editAmount);
  const editAmountErr =
    editAmount.trim() === ""
      ? "กรุณากรอกจำนวนเงิน"
      : !Number.isFinite(editAmountNum) || editAmountNum <= 0
      ? "จำนวนเงินต้องมากกว่า 0"
      : editAmountNum > 100000000
      ? "จำนวนเงินต้องไม่เกิน 100,000,000"
      : "";
  const editNoteErr =
    editNote.length > 200 ? "หมายเหตุต้องไม่เกิน 200 ตัวอักษร" : "";
  const isEditValid = !editTitleErr && !editAmountErr && !editNoteErr;

  const loadData = useCallback(async () => {
    try {
      const res = await fetch("/api/transactions", { cache: "no-store" });
      if (res.status === 401) {
        router.push("/login");
        return;
      }
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "โหลดประวัติไม่สำเร็จ");
        return;
      }
      setTransactions(Array.isArray(data.transactions) ? data.transactions : []);
      setCategories(Array.isArray(data.categories) ? data.categories : []);
    } catch {
      setError("ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้");
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const startEdit = (t: TransactionItem) => {
    setEditing(t);
    setEditTitle(t.title);
    setEditAmount(String(t.amount));
    setEditCategoryId(t.categoryId);
    setEditNote(t.note || "");
    setEditTouched({ title: false, amount: false, note: false });
  };

  const handleUpdate = async (e: FormEvent) => {
    e.preventDefault();
    setEditTouched({ title: true, amount: true, note: true });
    if (!editing || !isEditValid) return;

    setSaving(true);
    setError("");
    try {
      const res = await fetch(`/api/transactions/${editing.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: editTitle.trim(),
          amount: editAmountNum,
          categoryId: editCategoryId,
          note: editNote.trim() || null,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "แก้ไขไม่สำเร็จ");
        return;
      }
      setEditing(null);
      await loadData();
    } catch {
      setError("ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("ต้องการลบรายการนี้ใช่ไหม?")) return;
    setError("");
    try {
      const res = await fetch(`/api/transactions/${id}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "ลบไม่สำเร็จ");
        return;
      }
      setTransactions((prev) => prev.filter((item) => item.id !== id));
    } catch {
      setError("ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้");
    }
  };

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" }).catch(() => {});
    router.push("/login");
  }

  const filtered = transactions.filter((t) => {
    if (filterType !== "ALL" && t.type !== filterType) return false;
    if (filterCat !== "ALL" && t.categoryId !== filterCat) return false;
    return true;
  });

  const totalIncome = filtered
    .filter((t) => t.type === "INCOME")
    .reduce((sum, t) => sum + Number(t.amount), 0);
  const totalExpense = filtered
    .filter((t) => t.type === "EXPENSE")
    .reduce((sum, t) => sum + Number(t.amount), 0);

  const navItems = [
    { href: "/dashboard", label: "ภาพรวม", active: false },
    { href: "/add", label: "เพิ่ม", active: false },
    { href: "/history", label: "ประวัติ", active: true },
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
        <div className="max-w-4xl mx-auto space-y-5">
          <header className="flex items-center justify-between gap-3">
            <div>
              <p className="text-xs text-[#7A655C]">ดู แก้ไข และลบรายการทั้งหมด</p>
              <h1 className="text-2xl sm:text-3xl font-light text-[#2F2420]">
                <b className="font-semibold">ประวัติ</b>รายการ
              </h1>
            </div>
            <Link
              href="/add"
              className="shrink-0 rounded-full bg-[#B4272B] text-[#FFF3DC] px-5 py-2.5 text-sm font-semibold shadow-[0_4px_0_#861A1E] hover:-translate-y-0.5 transition"
            >
              + เพิ่มรายการ
            </Link>
          </header>

          <div className="flex flex-wrap items-center gap-2">
            {(["ALL", "EXPENSE", "INCOME"] as const).map((tp) => (
              <button
                key={tp}
                type="button"
                onClick={() => setFilterType(tp)}
                className={`rounded-full px-4 py-1.5 text-sm font-medium border transition ${
                  filterType === tp
                    ? "bg-[#B4272B] text-[#FFF3DC] border-[#B4272B]"
                    : "bg-white text-[#75625A] border-[#EFDDC0]"
                }`}
              >
                {tp === "ALL" ? "ทั้งหมด" : tp === "EXPENSE" ? "รายจ่าย" : "รายรับ"}
              </button>
            ))}

            <select
              value={filterCat}
              onChange={(e) => setFilterCat(e.target.value)}
              className="rounded-full px-4 py-1.5 text-sm bg-white border border-[#EFDDC0] text-[#2F2420] outline-none"
            >
              <option value="ALL">ทุกหมวดหมู่</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          {error && (
            <div
              role="alert"
              className="rounded-2xl bg-[#F7DEDB] text-[#861A1E] px-4 py-3 text-sm font-medium"
            >
              {error}
            </div>
          )}

          <div className="bg-white rounded-[28px] p-5 sm:p-6 shadow-sm space-y-4">
            <p className="text-xs text-[#7A655C] tabular-nums">
              {filtered.length} รายการ · รายรับ ฿{totalIncome.toLocaleString()} · รายจ่าย ฿
              {totalExpense.toLocaleString()}
            </p>

            {loading ? (
              <p className="text-sm text-[#7A655C] py-6 text-center">กำลังโหลดประวัติ…</p>
            ) : filtered.length === 0 ? (
              <p className="text-sm text-[#7A655C] py-8 text-center">
                ยังไม่มีรายการในหมวดตัวกรองนี้
              </p>
            ) : (
              <div className="divide-y divide-[#F3E6CE]">
                {filtered.map((t) => (
                  <div key={t.id} className="py-3.5 flex items-center gap-3">
                    <span className="w-11 h-11 shrink-0 rounded-2xl bg-[#F7DEDB] grid place-items-center text-lg">
                      {t.icon || (t.type === "INCOME" ? "💰" : "💸")}
                    </span>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-semibold text-[#2F2420] truncate">
                        {t.title}
                      </div>
                      <div className="text-xs text-[#7A655C]">
                        {t.categoryName} · {formatThaiDate(t.date)}
                        {t.note ? ` · ${t.note}` : ""}
                      </div>
                    </div>
                    <div
                      className={`text-sm font-semibold whitespace-nowrap tabular-nums ${
                        t.type === "INCOME" ? "text-[#55602B]" : "text-[#B4272B]"
                      }`}
                    >
                      {t.type === "INCOME" ? "+" : "−"}฿{Number(t.amount).toLocaleString()}
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => startEdit(t)}
                        className="text-xs border border-[#EFDDC0] rounded-full px-3 py-1 hover:border-[#B4272B] text-[#2F2420]"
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
        </div>
      </main>

      {editing && (
        <div
          className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4"
          onClick={() => setEditing(null)}
        >
          <form
            onSubmit={handleUpdate}
            onClick={(e) => e.stopPropagation()}
            noValidate
            className="w-full max-w-md bg-white rounded-[28px] p-6 space-y-4 shadow-xl"
          >
            <h2 className="text-lg font-semibold text-[#2F2420]">
              แก้ไขรายการ: {editing.title}
            </h2>
            <div className="space-y-3">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-medium text-[#7A655C]">
                    ชื่อรายการ
                  </label>
                  <span className="text-[11px] text-[#7A655C] tabular-nums">
                    {editTitle.length}/80
                  </span>
                </div>
                <input
                  type="text"
                  maxLength={80}
                  value={editTitle}
                  onChange={(e) => {
                    setEditTitle(e.target.value);
                    setEditTouched((t) => ({ ...t, title: true }));
                  }}
                  onBlur={() => setEditTouched((t) => ({ ...t, title: true }))}
                  aria-invalid={Boolean(editTouched.title && editTitleErr)}
                  className={`w-full rounded-xl bg-[#F5E7CE] px-3.5 py-2.5 text-sm outline-none border-2 transition ${
                    editTouched.title && editTitleErr
                      ? "border-[#B4272B]"
                      : "border-transparent"
                  }`}
                />
                {editTouched.title && editTitleErr && (
                  <p className="mt-1 text-xs text-[#B4272B] font-medium">{editTitleErr}</p>
                )}
              </div>
              <div>
                <label className="block text-xs font-medium text-[#7A655C] mb-1">
                  จำนวนเงิน (บาท)
                </label>
                <input
                  type="number"
                  min="0.01"
                  step="any"
                  value={editAmount}
                  onChange={(e) => {
                    setEditAmount(e.target.value);
                    setEditTouched((t) => ({ ...t, amount: true }));
                  }}
                  onBlur={() => setEditTouched((t) => ({ ...t, amount: true }))}
                  aria-invalid={Boolean(editTouched.amount && editAmountErr)}
                  className={`w-full rounded-xl bg-[#F5E7CE] px-3.5 py-2.5 text-sm outline-none tabular-nums border-2 transition ${
                    editTouched.amount && editAmountErr
                      ? "border-[#B4272B]"
                      : "border-transparent"
                  }`}
                />
                {editTouched.amount && editAmountErr && (
                  <p className="mt-1 text-xs text-[#B4272B] font-medium">{editAmountErr}</p>
                )}
              </div>
              <div>
                <label className="block text-xs font-medium text-[#7A655C] mb-1">
                  หมวดหมู่
                </label>
                <select
                  value={editCategoryId}
                  onChange={(e) => setEditCategoryId(e.target.value)}
                  className="w-full rounded-xl bg-[#F5E7CE] px-3.5 py-2.5 text-sm outline-none"
                >
                  {categories
                    .filter((c) => c.type === editing.type)
                    .map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.icon || "•"} {c.name}
                      </option>
                    ))}
                </select>
              </div>
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-medium text-[#7A655C]">
                    หมายเหตุ
                  </label>
                  <span className="text-[11px] text-[#7A655C] tabular-nums">
                    {editNote.length}/200
                  </span>
                </div>
                <input
                  type="text"
                  maxLength={200}
                  value={editNote}
                  onChange={(e) => {
                    setEditNote(e.target.value);
                    setEditTouched((t) => ({ ...t, note: true }));
                  }}
                  aria-invalid={Boolean(editTouched.note && editNoteErr)}
                  className={`w-full rounded-xl bg-[#F5E7CE] px-3.5 py-2.5 text-sm outline-none border-2 transition ${
                    editTouched.note && editNoteErr
                      ? "border-[#B4272B]"
                      : "border-transparent"
                  }`}
                />
                {editTouched.note && editNoteErr && (
                  <p className="mt-1 text-xs text-[#B4272B] font-medium">{editNoteErr}</p>
                )}
              </div>
            </div>
            <div className="flex gap-2 justify-end pt-2">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="border border-[#EFDDC0] rounded-full px-4 py-2 text-sm"
              >
                ยกเลิก
              </button>
              <button
                type="submit"
                disabled={saving || !isEditValid}
                className="bg-[#B4272B] text-[#FFF3DC] rounded-full px-5 py-2 text-sm font-semibold disabled:opacity-50"
              >
                {saving ? "กำลังบันทึก..." : "บันทึกการแก้ไข"}
              </button>
            </div>
          </form>
        </div>
      )}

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
