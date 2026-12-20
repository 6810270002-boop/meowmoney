"use client";

import { useCallback, useEffect, useState, FormEvent } from "react";
import { useRouter } from "next/navigation";

interface GoalItem {
  id: string;
  name: string;
  targetAmount: number;
  currentAmount: number;
  deadline: string | null;
  isCompleted: boolean;
}

function getDaysLeft(deadline: string | null) {
  if (!deadline) return null;
  const target = new Date(deadline);
  if (Number.isNaN(target.getTime())) return null;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  target.setHours(0, 0, 0, 0);
  return Math.ceil((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
}

function GoalIcon({ name }: { name: string }) {
  const lower = name.toLowerCase();
  if (lower.includes("ญี่ปุ่น") || lower.includes("เที่ยว") || lower.includes("บิน")) {
    return (
      <svg viewBox="0 0 80 80" className="w-20 h-20" aria-hidden="true">
        <path d="M12 42l56-22-18 50-12-18-26-10z" fill="#F3C6BE" />
        <path d="M38 52l30-32-24 22-6 10z" fill="#E6A99F" />
        <path
          d="M10 64c12-4 18-12 24-12"
          stroke="#B4272B"
          strokeWidth="2.5"
          strokeDasharray="4 4"
          fill="none"
          strokeLinecap="round"
        />
      </svg>
    );
  }
  if (
    lower.includes("ipad") ||
    lower.includes("iphone") ||
    lower.includes("คอม") ||
    lower.includes("มือถือ") ||
    lower.includes("ซื้อ")
  ) {
    return (
      <svg viewBox="0 0 80 80" className="w-20 h-20" aria-hidden="true">
        <rect x="20" y="10" width="40" height="60" rx="6" fill="#4A2C2A" />
        <rect x="25" y="16" width="30" height="47" rx="2" fill="#FFF8EC" />
        <circle cx="40" cy="34" r="7.5" fill="#B4272B" />
        <rect x="32" y="48" width="16" height="3.2" rx="1.6" fill="#D8B98B" />
        <rect x="35" y="54" width="10" height="2.4" rx="1.2" fill="#D8B98B" />
      </svg>
    );
  }
  return <span className="text-4xl">🎯</span>;
}

export default function GoalsPage() {
  const router = useRouter();
  const [goals, setGoals] = useState<GoalItem[]>([]);
  const [name, setName] = useState("");
  const [targetAmount, setTargetAmount] = useState("");
  const [deadline, setDeadline] = useState("");
  const [touched, setTouched] = useState({ name: false, targetAmount: false });
  const [addAmounts, setAddAmounts] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [error, setError] = useState("");
  const [msg, setMsg] = useState("");

  // Real-time Validation (สร้างเป้าหมาย)
  const nameErr =
    name.trim().length === 0
      ? "กรุณากรอกชื่อเป้าหมาย"
      : name.trim().length > 60
      ? "ชื่อเป้าหมายต้องไม่เกิน 60 ตัวอักษร"
      : "";
  const targetNum = Number(targetAmount);
  const targetErr =
    targetAmount.trim() === ""
      ? "กรุณากรอกยอดเป้าหมาย"
      : !Number.isFinite(targetNum) || targetNum <= 0
      ? "ยอดเป้าหมายต้องมากกว่า 0"
      : targetNum > 100000000
      ? "ยอดเป้าหมายต้องไม่เกิน 100,000,000"
      : "";
  const isCreateValid = !nameErr && !targetErr;

  const loadGoals = useCallback(async () => {
    try {
      const res = await fetch("/api/savings-goals", { cache: "no-store" });
      if (res.status === 401) {
        router.push("/login");
        return;
      }
      const data = await res.json();
      if (res.ok) setGoals(Array.isArray(data.goals) ? data.goals : []);
    } catch {
      setError("โหลดเป้าหมายไม่สำเร็จ");
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    void loadGoals();
  }, [loadGoals]);

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    setTouched({ name: true, targetAmount: true });
    if (!isCreateValid) return;

    setError("");
    setMsg("");
    setSaving(true);
    try {
      const res = await fetch("/api/savings-goals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          targetAmount: targetNum,
          deadline: deadline || null,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "สร้างเป้าหมายไม่สำเร็จ");
        return;
      }
      setName("");
      setTargetAmount("");
      setDeadline("");
      setTouched({ name: false, targetAmount: false });
      setModalOpen(false);
      setMsg("สร้างเป้าหมายสำเร็จ");
      await loadGoals();
    } catch {
      setError("ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้");
    } finally {
      setSaving(false);
    }
  };

  const handleContribute = async (goalId: string) => {
    const val = Number(addAmounts[goalId] || 0);
    if (!(val > 0)) return;
    setError("");
    setMsg("");
    try {
      const res = await fetch(`/api/savings-goals/${goalId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ addAmount: val }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "เติมเงินไม่สำเร็จ");
        return;
      }
      setAddAmounts((prev) => ({ ...prev, [goalId]: "" }));
      setMsg(data.message || "เติมเงินออมสำเร็จ");
      await loadGoals();
    } catch {
      setError("ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้");
    }
  };

  const handleDelete = async (goalId: string) => {
    if (!confirm("ต้องการลบเป้าหมายนี้ใช่ไหม?")) return;
    try {
      const res = await fetch(`/api/savings-goals/${goalId}`, { method: "DELETE" });
      if (res.ok) {
        setGoals((prev) => prev.filter((g) => g.id !== goalId));
      }
    } catch {
      setError("ลบเป้าหมายไม่สำเร็จ");
    }
  };

  return (
    <div className="min-h-dvh w-full bg-[#FFF6E6] pl-[92px] text-[#2F2420]">
      <main className="max-w-[1280px] mx-auto px-6 sm:px-10 py-8 space-y-6">
        <header className="flex items-center justify-between gap-4">
          <div>
            <p className="text-xs text-[#7A655C]">เก็บเงินทีละนิดจนน้องแมวดีใจ</p>
            <h1 className="text-3xl sm:text-[34px] leading-tight font-light text-[#2F2420]">
              <b className="font-semibold">เป้าหมาย</b>การออม
            </h1>
          </div>

          <button
            type="button"
            onClick={() => {
              setError("");
              setTouched({ name: false, targetAmount: false });
              setModalOpen(true);
            }}
            className="shrink-0 rounded-full bg-[#B4272B] text-[#FFF3DC] px-6 py-3 text-sm font-semibold shadow-[0_4px_0_#861A1E] hover:-translate-y-0.5 transition"
          >
            + สร้างเป้าหมายใหม่
          </button>
        </header>

        {msg && (
          <div className="rounded-2xl bg-[#E9F0DF] text-[#55602B] px-4 py-3 text-sm font-medium">
            {msg}
          </div>
        )}
        {error && (
          <div
            role="alert"
            className="rounded-2xl bg-[#F7DEDB] text-[#861A1E] px-4 py-3 text-sm font-medium"
          >
            {error}
          </div>
        )}

        {loading ? (
          <p className="text-sm text-[#7A655C] py-6">กำลังโหลดเป้าหมาย…</p>
        ) : goals.length === 0 ? (
          <div className="bg-white rounded-[28px] p-10 text-center text-sm text-[#7A655C] shadow-sm">
            ยังไม่มีเป้าหมายการออม กดปุ่ม “+ สร้างเป้าหมายใหม่” ด้านบนเพื่อเริ่มต้นได้เลย
          </div>
        ) : (
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
            {goals.map((g) => {
              const pct =
                g.targetAmount > 0
                  ? Math.min(100, (g.currentAmount / g.targetAmount) * 100)
                  : 0;
              const daysLeft = getDaysLeft(g.deadline);
              const isTravel =
                g.name.toLowerCase().includes("ญี่ปุ่น") ||
                g.name.toLowerCase().includes("เที่ยว");
              const rawAdd = addAmounts[g.id] ?? "";
              const addNum = Number(rawAdd);
              const addErr =
                rawAdd !== "" && (!Number.isFinite(addNum) || addNum <= 0)
                  ? "จำนวนเงินต้องมากกว่า 0"
                  : "";

              return (
                <div
                  key={g.id}
                  className="bg-white rounded-[30px] p-6 shadow-sm flex items-center gap-6"
                >
                  <div
                    className={`w-36 h-36 sm:w-40 sm:h-40 shrink-0 rounded-[26px] flex items-center justify-center ${
                      isTravel ? "bg-[#DCE4BE]" : "bg-[#F4E6CC]"
                    }`}
                  >
                    <GoalIcon name={g.name} />
                  </div>

                  <div className="flex-1 min-w-0 space-y-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h2 className="text-2xl font-bold text-[#2F2420] truncate">
                          {g.name}
                          {g.isCompleted && (
                            <span className="ml-2 text-xs px-2.5 py-0.5 rounded-full bg-[#E9F0DF] text-[#55602B] align-middle font-medium">
                              ถึงเป้าแล้ว
                            </span>
                          )}
                        </h2>
                        {g.deadline && (
                          <p className="text-sm text-[#8E7A70] mt-0.5">
                            {daysLeft !== null && daysLeft >= 0
                              ? `เหลืออีก ${daysLeft} วัน · `
                              : daysLeft !== null
                              ? "เลยกำหนดแล้ว · "
                              : ""}
                            กำหนด{" "}
                            {new Date(g.deadline).toLocaleDateString("th-TH", {
                              day: "numeric",
                              month: "short",
                              year: "2-digit",
                            })}
                          </p>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDelete(g.id)}
                        className="text-xs text-[#861A1E]/75 hover:text-[#861A1E] hover:underline shrink-0"
                      >
                        ลบ
                      </button>
                    </div>

                    <p className="text-base tabular-nums text-[#2F2420]">
                      <b className="text-[28px] font-bold">
                        ฿{Number(g.currentAmount).toLocaleString()}
                      </b>{" "}
                      <span className="text-sm text-[#8E7A70]">
                        จาก ฿{Number(g.targetAmount).toLocaleString()}
                      </span>
                    </p>

                    <div className="h-3 bg-[#EFE2CA] rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#B4272B] transition-all"
                        style={{ width: `${pct}%` }}
                      />
                    </div>

                    {!g.isCompleted && (
                      <div className="pt-1 space-y-1">
                        <div className="flex items-center gap-3">
                          <input
                            type="number"
                            min="0.01"
                            step="any"
                            placeholder="จำนวนเงิน"
                            value={rawAdd}
                            onChange={(e) =>
                              setAddAmounts((prev) => ({
                                ...prev,
                                [g.id]: e.target.value,
                              }))
                            }
                            aria-invalid={Boolean(addErr)}
                            className={`w-full rounded-2xl bg-[#F6E9D2] px-4 py-3 text-sm text-[#2F2420] placeholder:text-[#9A877D] outline-none tabular-nums border-2 transition ${
                              addErr ? "border-[#B4272B]" : "border-transparent"
                            }`}
                          />
                          <button
                            type="button"
                            disabled={!rawAdd || Boolean(addErr)}
                            onClick={() => handleContribute(g.id)}
                            className="shrink-0 rounded-2xl bg-[#B4272B] text-[#FFF3DC] px-6 py-3 text-sm font-semibold hover:bg-[#861A1E] transition disabled:opacity-50"
                          >
                            เติมเงินออม
                          </button>
                        </div>
                        {addErr && (
                          <p className="text-xs text-[#B4272B] font-medium">{addErr}</p>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      {modalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4"
          onClick={() => setModalOpen(false)}
        >
          <form
            onSubmit={handleCreate}
            onClick={(e) => e.stopPropagation()}
            noValidate
            className="w-full max-w-md bg-white rounded-[28px] p-6 space-y-4 shadow-xl"
          >
            <h2 className="text-lg font-semibold text-[#2F2420]">สร้างเป้าหมายใหม่</h2>
            <div className="space-y-3">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-medium text-[#7A655C]">
                    ชื่อเป้าหมาย
                  </label>
                  <span className="text-[11px] text-[#7A655C] tabular-nums">
                    {name.length}/60
                  </span>
                </div>
                <input
                  type="text"
                  maxLength={60}
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    setTouched((t) => ({ ...t, name: true }));
                  }}
                  onBlur={() => setTouched((t) => ({ ...t, name: true }))}
                  placeholder="เช่น เที่ยวญี่ปุ่น"
                  aria-invalid={Boolean(touched.name && nameErr)}
                  className={`w-full rounded-xl bg-[#F5E7CE] px-3.5 py-2.5 text-sm outline-none border-2 transition ${
                    touched.name && nameErr ? "border-[#B4272B]" : "border-transparent"
                  }`}
                />
                {touched.name && nameErr && (
                  <p className="mt-1 text-xs text-[#B4272B] font-medium">{nameErr}</p>
                )}
              </div>
              <div>
                <label className="block text-xs font-medium text-[#7A655C] mb-1">
                  ยอดเป้าหมาย (บาท)
                </label>
                <input
                  type="number"
                  min="1"
                  step="any"
                  value={targetAmount}
                  onChange={(e) => {
                    setTargetAmount(e.target.value);
                    setTouched((t) => ({ ...t, targetAmount: true }));
                  }}
                  onBlur={() => setTouched((t) => ({ ...t, targetAmount: true }))}
                  placeholder="40000"
                  aria-invalid={Boolean(touched.targetAmount && targetErr)}
                  className={`w-full rounded-xl bg-[#F5E7CE] px-3.5 py-2.5 text-sm outline-none tabular-nums border-2 transition ${
                    touched.targetAmount && targetErr
                      ? "border-[#B4272B]"
                      : "border-transparent"
                  }`}
                />
                {touched.targetAmount && targetErr && (
                  <p className="mt-1 text-xs text-[#B4272B] font-medium">{targetErr}</p>
                )}
              </div>
              <div>
                <label className="block text-xs font-medium text-[#7A655C] mb-1">
                  กำหนดวัน (ไม่บังคับ)
                </label>
                <input
                  type="date"
                  value={deadline}
                  onChange={(e) => setDeadline(e.target.value)}
                  className="w-full rounded-xl bg-[#F5E7CE] px-3.5 py-2.5 text-sm outline-none"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-full border border-[#EFDDC0] px-4 py-2 text-sm"
              >
                ยกเลิก
              </button>
              <button
                type="submit"
                disabled={saving || !isCreateValid}
                className="rounded-full bg-[#B4272B] text-[#FFF3DC] px-5 py-2 text-sm font-semibold disabled:opacity-50"
              >
                {saving ? "กำลังบันทึก..." : "บันทึกเป้าหมาย"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
