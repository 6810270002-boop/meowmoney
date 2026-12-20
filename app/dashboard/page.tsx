"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { MeowCat, MOOD_META, type Mood } from "@/components/MeowCat";

interface BudgetItem {
  id: string;
  categoryId: string;
  categoryName: string;
  limit: number;
  spent: number;
}

interface CategoryOption {
  id: string;
  name: string;
  type: "INCOME" | "EXPENSE";
}

interface GoalItem {
  id: string;
  title: string;
  currentAmount: number;
  targetAmount: number;
}

interface TxItem {
  id: string;
  title: string;
  amount: number;
  type: "INCOME" | "EXPENSE";
  date: string;
}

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
  budgets: BudgetItem[];
  savingsGoals: GoalItem[];
  recentTransactions: TxItem[];
}

const MOOD_ORDER: Mood[] = ["interested", "sad", "angry", "happy"];

const MOOD_COPY: Record<Mood, { title: string; sub: string }> = {
  interested: {
    title: "ยังสบาย ๆ เหมียว",
    sub: "เดือนนี้ใช้ไปต่ำกว่า 80% ของงบทั้งหมด ยังเหลือที่ว่างอีกเยอะ",
  },
  sad: {
    title: "ใกล้เต็มงบแล้วนะ…",
    sub: "ใช้ไปแล้ว 80–100% ของงบ ลองชะลอการใช้จ่ายสักหน่อยไหม",
  },
  angry: {
    title: "เกินงบแล้ว!",
    sub: "ใช้เกินงบเดือนนี้ ถึงเวลาคุมรายจ่ายอย่างจริงจัง",
  },
  happy: {
    title: "ถึงเป้าแล้ว เก่งมาก!",
    sub: "มีเป้าหมายออมที่เก็บครบแล้ว น้องแมวดีใจสุด ๆ",
  },
};

type CategoryArtKey = "food" | "trip" | "shop" | "home" | "fun";

const CATEGORY_ART_META: Record<
  CategoryArtKey,
  { name: string; bg: string; keywords: string[] }
> = {
  food: { name: "อาหาร", bg: "var(--tint)", keywords: ["อาหาร", "กิน", "ข้าว", "กาแฟ", "ชาบู"] },
  trip: { name: "เดินทาง", bg: "var(--mood-happy-bg)", keywords: ["เดินทาง", "รถ", "bts", "mrt", "น้ำมัน"] },
  shop: { name: "ช้อปปิ้ง", bg: "var(--soft)", keywords: ["ช้อป", "ซื้อ", "เสื้อ", "ของ"] },
  home: { name: "ที่พัก", bg: "var(--mood-angry-bg)", keywords: ["ที่พัก", "เช่า", "บ้าน", "หอ", "ค่าไฟ"] },
  fun: { name: "บันเทิง", bg: "var(--mood-interested-bg)", keywords: ["บันเทิง", "หนัง", "เกม", "เที่ยว", "ป๊อปคอร์น"] },
};

const DEFAULT_EXPENSE_CATS: CategoryOption[] = [
  { id: "default-exp-food", name: "อาหาร", type: "EXPENSE" },
  { id: "default-exp-trip", name: "เดินทาง", type: "EXPENSE" },
  { id: "default-exp-shop", name: "ช้อปปิ้ง", type: "EXPENSE" },
  { id: "default-exp-home", name: "ที่พัก", type: "EXPENSE" },
  { id: "default-exp-fun", name: "บันเทิง", type: "EXPENSE" },
];

function resolveCategoryArtKey(name: string, index: number): CategoryArtKey {
  const lower = (name || "").toLowerCase();
  for (const [key, meta] of Object.entries(CATEGORY_ART_META) as [
    CategoryArtKey,
    (typeof CATEGORY_ART_META)[CategoryArtKey],
  ][]) {
    if (meta.keywords.some((kw) => lower.includes(kw.toLowerCase()))) {
      return key;
    }
  }
  const order: CategoryArtKey[] = ["food", "trip", "shop", "home", "fun"];
  return order[index % order.length];
}

function CategoryArt({ artKey }: { artKey: CategoryArtKey }) {
  if (artKey === "food") {
    return (
      <svg viewBox="0 0 120 120" className="w-full h-full" aria-hidden="true">
        <path d="M20 60h80c0 24-17 38-40 38S20 84 20 60z" fill="var(--brand)" />
        <ellipse cx="60" cy="60" rx="40" ry="9" fill="var(--brand-deep)" />
        <path
          d="M30 58c6-12 12 4 18-8s12 8 18-4 12 8 20-2"
          stroke="var(--soft)"
          strokeWidth="5"
          fill="none"
          strokeLinecap="round"
        />
        <circle cx="76" cy="52" r="7" fill="#E8B44F" />
        <circle cx="76" cy="52" r="3" fill="var(--shell)" />
        <path d="M34 40l42-28M40 45l42-28" stroke="var(--tan)" strokeWidth="3.5" strokeLinecap="round" />
        <path d="M46 100h28" stroke="var(--brand-deep)" strokeWidth="6" strokeLinecap="round" />
      </svg>
    );
  }
  if (artKey === "trip") {
    return (
      <svg viewBox="0 0 120 120" className="w-full h-full" aria-hidden="true">
        <rect x="16" y="34" width="88" height="54" rx="14" fill="var(--brand)" />
        <rect x="24" y="43" width="22" height="20" rx="5" fill="var(--soft)" />
        <rect x="50" y="43" width="22" height="20" rx="5" fill="var(--soft)" />
        <rect x="76" y="43" width="20" height="20" rx="5" fill="var(--soft)" />
        <rect x="16" y="70" width="88" height="6" fill="var(--brand-deep)" />
        <circle cx="36" cy="90" r="10" fill="var(--ink)" />
        <circle cx="36" cy="90" r="4" fill="var(--soft)" />
        <circle cx="84" cy="90" r="10" fill="var(--ink)" />
        <circle cx="84" cy="90" r="4" fill="var(--soft)" />
        <path d="M8 102h104" stroke="var(--income)" strokeWidth="4" strokeLinecap="round" />
      </svg>
    );
  }
  if (artKey === "shop") {
    return (
      <svg viewBox="0 0 120 120" className="w-full h-full" aria-hidden="true">
        <path d="M80 56l24-8 6 40-24 4z" fill="var(--tint)" />
        <path d="M28 48h60l6 54H22z" fill="var(--brand)" />
        <path d="M44 48c0-20 28-20 28 0" stroke="var(--brand-deep)" strokeWidth="5" fill="none" strokeLinecap="round" />
        <circle cx="58" cy="76" r="13" fill="var(--soft)" />
        <path
          d="M58 84c-9-5-10-10-6-13 3-2 5 0 6 2 1-2 3-4 6-2 4 3 3 8-6 13z"
          fill="var(--brand)"
        />
      </svg>
    );
  }
  if (artKey === "home") {
    return (
      <svg viewBox="0 0 120 120" className="w-full h-full" aria-hidden="true">
        <path d="M14 60L60 20l46 40z" fill="var(--brand)" />
        <rect x="26" y="58" width="68" height="44" rx="3" fill="var(--soft)" />
        <rect x="52" y="72" width="16" height="30" rx="8" fill="var(--brand-deep)" />
        <rect x="32" y="68" width="14" height="14" rx="3" fill="var(--surface)" />
        <rect x="74" y="68" width="14" height="14" rx="3" fill="var(--surface)" />
        <circle cx="104" cy="84" r="14" fill="var(--income)" />
        <rect x="102" y="92" width="4" height="12" fill="var(--ink)" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 120 120" className="w-full h-full" aria-hidden="true">
      <circle cx="42" cy="48" r="12" fill="var(--shell)" />
      <circle cx="60" cy="40" r="13" fill="var(--shell)" />
      <circle cx="78" cy="48" r="12" fill="var(--shell)" />
      <path d="M32 58h56l-8 46H40z" fill="var(--brand)" />
      <path d="M43 58h9l2 46h-6zM68 58h9l-5 46h-6z" fill="var(--shell)" />
      <circle cx="92" cy="34" r="5" fill="#E8B44F" />
    </svg>
  );
}

function getInitials(name: string) {
  const trimmed = (name || "U").trim();
  const parts = trimmed.split(/\s+/);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }
  return trimmed.slice(0, 2).toUpperCase();
}

function normalizeDashboard(raw: any): DashboardData {
  const rawBudgets = Array.isArray(raw?.budgets)
    ? raw.budgets
    : Array.isArray(raw?.budget)
    ? raw.budget
    : [];

  return {
    user: raw?.user ?? { id: "", name: "ผู้ใช้", email: "" },
    summary: {
      totalIncome: Number(raw?.summary?.totalIncome ?? 0),
      totalExpense: Number(raw?.summary?.totalExpense ?? 0),
      balance: Number(raw?.summary?.balance ?? 0),
      totalBudget: Number(raw?.summary?.totalBudget ?? 0),
      budgetPercent: Number(raw?.summary?.budgetPercent ?? 0),
    },
    mood: (raw?.mood as Mood) || "interested",
    budgets: rawBudgets.map((b: any) => ({
      id: String(b.id ?? b.categoryId ?? ""),
      categoryId: String(b.categoryId ?? b.category?.id ?? ""),
      categoryName: String(b.categoryName ?? b.category?.name ?? ""),
      limit: Number(b.limit ?? b.budgetAmount ?? 0),
      spent: Number(b.spent ?? b.spentAmount ?? 0),
    })),
    savingsGoals: Array.isArray(raw?.savingsGoals)
      ? raw.savingsGoals.map((g: any) => ({
          id: String(g.id ?? ""),
          title: String(g.title ?? g.name ?? ""),
          currentAmount: Number(g.currentAmount ?? 0),
          targetAmount: Number(g.targetAmount ?? 0),
        }))
      : [],
    recentTransactions: Array.isArray(raw?.recentTransactions)
      ? raw.recentTransactions.map((t: any) => ({
          id: String(t.id ?? ""),
          title: String(t.title ?? t.description ?? t.categoryName ?? ""),
          amount: Number(t.amount ?? 0),
          type: t.type === "INCOME" ? "INCOME" : "EXPENSE",
          date: String(t.date ?? ""),
        }))
      : [],
  };
}

export default function DashboardPage() {
  const router = useRouter();
  const [data, setData] = useState<DashboardData | null>(null);
  const [expenseCats, setExpenseCats] = useState<CategoryOption[]>([]);
  const [loading, setLoading] = useState(true);
  const hasLoadedOnce = useRef(false);

  const [budgetOpen, setBudgetOpen] = useState(false);
  const [draftLimits, setDraftLimits] = useState<Record<string, string>>({});
  const [savingBudget, setSavingBudget] = useState(false);
  const [budgetErr, setBudgetErr] = useState<string | null>(null);

  const loadDashboard = useCallback(
    async (silent = false) => {
      if (!silent && !hasLoadedOnce.current) {
        setLoading(true);
      }
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 12000);
      try {
        const dashRes = await fetch("/api/dashboard", {
          cache: "no-store",
          signal: controller.signal,
        });
        if (dashRes.status === 401) {
          router.push("/login");
          return;
        }
        if (dashRes.ok) {
          const dashJson = await dashRes.json();
          const normalized = normalizeDashboard(dashJson);
          setData(normalized);
          hasLoadedOnce.current = true;
        }

        fetch("/api/transactions", { cache: "no-store" })
          .then((r) => (r.ok ? r.json() : null))
          .then((txJson) => {
            if (txJson && Array.isArray(txJson.categories)) {
              setExpenseCats(
                txJson.categories.filter((c: CategoryOption) => c.type === "EXPENSE")
              );
            }
          })
          .catch(() => {});
      } catch {
        // คงข้อมูลเดิมไว้ถ้ามีอยู่แล้ว
      } finally {
        clearTimeout(timer);
        setLoading(false);
      }
    },
    [router]
  );

  useEffect(() => {
    void loadDashboard(false);
  }, [loadDashboard]);

  const modalCats = (() => {
    const map = new Map<string, CategoryOption>();
    for (const c of DEFAULT_EXPENSE_CATS) {
      map.set(c.name, c);
    }
    if (data) {
      for (const b of data.budgets) {
        if (b.categoryName) {
          const fallbackDefaultId =
            DEFAULT_EXPENSE_CATS.find((d) => d.name === b.categoryName)?.id || "";
          map.set(b.categoryName, {
            id: (b.categoryId || "").trim() || fallbackDefaultId,
            name: b.categoryName,
            type: "EXPENSE",
          });
        }
      }
    }
    for (const c of expenseCats) {
      if (c.name && (c.id || "").trim()) {
        map.set(c.name, c);
      }
    }
    return Array.from(map.values()).filter((c) => (c.id || "").trim().length > 0);
  })();

  function openBudgetModal() {
    if (!data) return;
    const next: Record<string, string> = {};
    for (const c of modalCats) next[c.id] = "";
    for (const b of data.budgets) {
      if (b.limit > 0) {
        const matchedCat = modalCats.find(
          (c) => c.id === b.categoryId || c.name === b.categoryName
        );
        if (matchedCat) {
          next[matchedCat.id] = String(b.limit);
        }
      }
    }
    setDraftLimits(next);
    setBudgetErr(null);
    setBudgetOpen(true);
  }

  function applyBudgetsToData(prev: DashboardData, savedList: BudgetItem[]): DashboardData {
    const nextMap = new Map<string, BudgetItem>();
    for (const b of prev.budgets) {
      nextMap.set(b.categoryName, b);
    }
    for (const s of savedList) {
      const catName = String(s.categoryName ?? "");
      if (!catName) continue;
      const prevSpent = Number(nextMap.get(catName)?.spent ?? 0);
      nextMap.set(catName, {
        id: String(s.id ?? s.categoryId),
        categoryId: String(s.categoryId),
        categoryName: catName,
        limit: Number(s.limit ?? 0),
        spent: prevSpent,
      });
    }
    const budgets = Array.from(nextMap.values());
    const totalBudget = budgets.reduce((sum, b) => sum + b.limit, 0);
    const budgetPercent =
      totalBudget > 0 ? Math.round((prev.summary.totalExpense / totalBudget) * 100) : 0;
    return {
      ...prev,
      budgets,
      summary: {
        ...prev.summary,
        totalBudget,
        budgetPercent,
      },
    };
  }

  async function saveBudgets(e: React.FormEvent) {
    e.preventDefault();
    if (!data) return;

    setSavingBudget(true);
    setBudgetErr(null);

    const catById = new Map(modalCats.map((c) => [c.id, c]));
    const currentLimits = new Map<string, number>();
    for (const b of data.budgets) {
      if (b.categoryId) currentLimits.set(b.categoryId, b.limit);
      const cat = modalCats.find((c) => c.name === b.categoryName);
      if (cat) currentLimits.set(cat.id, b.limit);
    }

    const items = Object.entries(draftLimits)
      .map(([categoryId, val]) => ({
        categoryId: categoryId.trim(),
        limit: Number(val),
      }))
      .filter(
        (x) =>
          x.categoryId.length > 0 &&
          Number.isFinite(x.limit) &&
          x.limit > 0 &&
          currentLimits.get(x.categoryId) !== x.limit
      );

    if (items.length === 0) {
      const hasAnyPositive = Object.values(draftLimits).some(
        (val) => Number.isFinite(Number(val)) && Number(val) > 0
      );
      if (!hasAnyPositive) {
        setBudgetErr("กรุณากรอกงบประมาณอย่างน้อย 1 หมวด");
        setSavingBudget(false);
        return;
      }
      setBudgetOpen(false);
      setSavingBudget(false);
      return;
    }

    const prevData = data;
    const optimisticItems: BudgetItem[] = items
      .map((item) => {
        const cat = catById.get(item.categoryId);
        if (!cat) return null;
        const existing = prevData.budgets.find(
          (b) => b.categoryId === item.categoryId || b.categoryName === cat.name
        );
        return {
          id: existing?.id || item.categoryId,
          categoryId: item.categoryId,
          categoryName: cat.name,
          limit: item.limit,
          spent: Number(existing?.spent ?? 0),
        };
      })
      .filter((x): x is BudgetItem => x !== null);

    setData((prev) => (prev ? applyBudgetsToData(prev, optimisticItems) : prev));
    setBudgetOpen(false);

    try {
      const batchRes = await fetch("/api/budgets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items }),
      });

      if (batchRes.ok) {
        const batchJson = await batchRes.json().catch(() => null);
        const savedList: BudgetItem[] = Array.isArray(batchJson?.budgets)
          ? batchJson.budgets
          : [];
        if (savedList.length > 0) {
          setData((prev) => (prev ? applyBudgetsToData(prev, savedList) : prev));
        }
        return;
      }

      if (batchRes.status === 400 || batchRes.status === 404) {
        const errJson = await batchRes.json().catch(() => ({}));
        if (errJson?.error === "กรุณาเลือกหมวดหมู่") {
          const singleResults = await Promise.all(
            items.map(async (item) => {
              const res = await fetch("/api/budgets", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(item),
              });
              if (!res.ok) {
                const err = await res.json().catch(() => ({}));
                throw new Error(err.error || "บันทึกงบประมาณไม่สำเร็จ");
              }
              const json = await res.json();
              return json?.budget as BudgetItem | undefined;
            })
          );
          const savedList = singleResults.filter((x): x is BudgetItem => Boolean(x));
          if (savedList.length > 0) {
            setData((prev) => (prev ? applyBudgetsToData(prev, savedList) : prev));
          }
          return;
        }
        throw new Error(errJson?.error || "บันทึกงบประมาณไม่สำเร็จ");
      }

      const errJson = await batchRes.json().catch(() => ({}));
      throw new Error(errJson?.error || "บันทึกงบประมาณไม่สำเร็จ");
    } catch (err) {
      setData(prevData);
      setBudgetErr(err instanceof Error ? err.message : "เชื่อมต่อเซิร์ฟเวอร์ไม่ได้");
      setBudgetOpen(true);
    } finally {
      setSavingBudget(false);
    }
  }

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" }).catch(() => {});
    router.push("/login");
  }

  if (loading && !data) {
    return (
      <div className="min-h-dvh md:pl-[92px] bg-[var(--shell)] text-[var(--muted)] flex items-center justify-center p-6">
        กำลังโหลดหน้าภาพรวม...
      </div>
    );
  }
  if (!data) {
    return (
      <div className="min-h-dvh md:pl-[92px] bg-[var(--shell)] text-[var(--expense)] flex items-center justify-center p-6">
        โหลดข้อมูลไม่สำเร็จ
      </div>
    );
  }

  const mood = data.mood || "interested";
  const copy = MOOD_COPY[mood];
  const pct = data.summary.budgetPercent ?? 0;
  const initials = getInitials(data.user.name);

  const tiles = (["food", "trip", "shop", "home", "fun"] as CategoryArtKey[]).map(
    (key, idx) => {
      const meta = CATEGORY_ART_META[key];
      const matched = data.budgets.find((b) => {
        const bName = (b.categoryName || "").trim();
        return bName === meta.name || resolveCategoryArtKey(bName, idx) === key;
      });
      return {
        key,
        name: matched?.categoryName || meta.name,
        bg: meta.bg,
        spent: Number(matched?.spent ?? 0),
        limit: Number(matched?.limit ?? 0),
      };
    }
  );

  const navItems = [
    { href: "/dashboard", label: "ภาพรวม", active: true },
    { href: "/add", label: "เพิ่ม", active: false },
    { href: "/history", label: "ประวัติ", active: false },
    { href: "/goals", label: "เป้าหมาย", active: false },
  ];

  return (
    <div className="min-h-dvh md:h-dvh w-full md:pl-[92px] bg-[var(--brand)] flex flex-col overflow-x-hidden md:overflow-hidden">
      <main className="flex-1 min-w-0 bg-[var(--shell)] md:rounded-l-[32px] pb-20 md:pb-0 md:overflow-hidden grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_290px]">
        <div className="min-w-0 p-4 sm:p-6 md:overflow-y-auto flex flex-col gap-5">
          <header className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <span className="md:hidden w-10 h-10 shrink-0 rounded-2xl bg-[var(--brand)] text-[var(--on-brand)] font-bold text-sm flex items-center justify-center">
                {initials}
              </span>
              <h1 className="text-2xl sm:text-3xl font-light text-[var(--ink)] truncate">
                สวัสดี <b className="font-semibold">{data.user.name}</b>
              </h1>
            </div>
            <Link href="/add" className="mm-btn shrink-0 text-sm">
              + เพิ่มรายการ
            </Link>
          </header>

          <section className="grid grid-cols-[minmax(0,1fr)_72px] sm:grid-cols-[minmax(0,1fr)_84px] gap-3 sm:gap-4 items-stretch">
            <div className="relative min-h-[260px] sm:min-h-[310px] rounded-[28px] overflow-hidden bg-[var(--soft)] border border-[var(--line)] flex items-center justify-center pb-20">
              <div className="w-44 h-44 sm:w-56 sm:h-56 pointer-events-none select-none mm-bob">
                <MeowCat mood={mood} framed={false} className="w-full h-full" />
              </div>
              <div className="absolute inset-x-0 bottom-0 rounded-t-[28px] bg-[var(--brand)] text-[var(--on-brand)] px-5 sm:px-6 py-3.5 sm:py-4">
                <h2 className="text-lg sm:text-2xl font-semibold leading-snug">{copy.title}</h2>
                <p className="text-xs sm:text-sm opacity-95">
                  เดือนนี้ใช้ไป {pct}% ของงบทั้งหมด · {copy.sub}
                </p>
              </div>
            </div>

            <div
              aria-label="สถานะอารมณ์น้องแมว"
              className="flex flex-col justify-between gap-2 py-0.5 pointer-events-none select-none"
            >
              {MOOD_ORDER.map((m) => {
                const active = m === mood;
                return (
                  <div
                    key={m}
                    className={`flex flex-col items-center gap-1 text-[11px] ${
                      active ? "font-semibold text-[var(--ink)]" : "text-[var(--muted)]"
                    }`}
                  >
                    <span
                      className={`w-12 h-12 sm:w-14 sm:h-14 rounded-2xl p-1 flex items-center justify-center border border-[var(--line)] ${
                        active ? "ring-2 ring-[var(--brand)]" : ""
                      }`}
                      style={{ background: MOOD_META[m].bg }}
                    >
                      <MeowCat mood={m} framed={false} className="w-full h-full" />
                    </span>
                    <span>{MOOD_META[m].label}</span>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-lg sm:text-xl font-light text-[var(--ink)]">
                <b className="font-semibold">งบประมาณ</b> รายหมวด
              </h2>
              <button
                type="button"
                onClick={openBudgetModal}
                className="rounded-full bg-[var(--brand)] text-[var(--on-brand)] px-4 py-1.5 text-xs font-medium hover:opacity-95"
              >
                ตั้งงบประมาณ
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-3.5">
              {tiles.map((t) => {
                const ratio = t.limit > 0 ? (t.spent / t.limit) * 100 : 0;
                return (
                  <div key={t.name} className="mm-tile flex flex-col gap-1.5 min-w-0">
                    <div
                      className="aspect-square rounded-[24px] border border-[var(--line)] p-3.5 flex items-center justify-center"
                      style={{ background: t.bg }}
                    >
                      <div className="w-full h-full pointer-events-none select-none">
                        <CategoryArt artKey={t.key} />
                      </div>
                    </div>
                    <b className="text-sm text-[var(--ink)] truncate">{t.name}</b>
                    {t.limit > 0 ? (
                      <>
                        <span className="text-[11px] text-[var(--muted)] tabular-nums">
                          ฿{t.spent.toLocaleString()} / ฿{t.limit.toLocaleString()}
                        </span>
                        <div className="h-2 rounded-full bg-[var(--track)] overflow-hidden">
                          <div
                            className={`mm-fill ${
                              ratio > 100 ? "over" : ratio >= 80 ? "warn" : ""
                            }`}
                            style={{ width: `${Math.min(100, ratio)}%` }}
                          />
                        </div>
                      </>
                    ) : (
                      <span className="text-[11px] text-[var(--muted)]">ยังไม่ตั้งงบ</span>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        </div>

        <aside className="bg-[var(--panel)] lg:rounded-l-[32px] p-4 sm:p-5 md:overflow-y-auto space-y-5 border-t lg:border-t-0 lg:border-l border-[var(--line)]">
          <div className="rounded-[22px] bg-[var(--soft)] p-4">
            <span className="text-xs text-[var(--muted)]">คงเหลือเดือนนี้</span>
            <strong className="block text-2xl sm:text-3xl font-semibold tabular-nums text-[var(--ink)] mt-0.5">
              ฿{data.summary.balance.toLocaleString()}
            </strong>
            <div className="grid grid-cols-2 gap-2 mt-3">
              <div className="rounded-xl bg-[var(--surface)] px-3 py-2">
                <small className="block text-[11px] text-[var(--muted)]">รายรับ</small>
                <b className="text-xs sm:text-sm text-[var(--income)] tabular-nums">
                  +฿{data.summary.totalIncome.toLocaleString()}
                </b>
              </div>
              <div className="rounded-xl bg-[var(--surface)] px-3 py-2">
                <small className="block text-[11px] text-[var(--muted)]">รายจ่าย</small>
                <b className="text-xs sm:text-sm text-[var(--expense)] tabular-nums">
                  -฿{data.summary.totalExpense.toLocaleString()}
                </b>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-[var(--ink)]">เป้าหมายออม</h3>
              <Link href="/goals" className="text-xs text-[var(--brand)] hover:underline">
                จัดการทั้งหมด →
              </Link>
            </div>
            {data.savingsGoals.length === 0 ? (
              <p className="text-xs text-[var(--muted)]">ยังไม่มีเป้าหมายการออม</p>
            ) : (
              <ul className="space-y-2 text-xs">
                {data.savingsGoals.map((g) => (
                  <li key={g.id} className="flex justify-between gap-2">
                    <span className="truncate">{g.title}</span>
                    <span className="tabular-nums text-[var(--muted)] shrink-0">
                      ฿{g.currentAmount.toLocaleString()} / ฿{g.targetAmount.toLocaleString()}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-[var(--ink)]">รายการล่าสุด</h3>
              <Link href="/history" className="text-xs text-[var(--brand)] hover:underline">
                ดูทั้งหมด →
              </Link>
            </div>
            {data.recentTransactions.length === 0 ? (
              <p className="text-xs text-[var(--muted)]">ยังไม่มีรายการ</p>
            ) : (
              <ul className="divide-y divide-[var(--line)] text-xs">
                {data.recentTransactions.slice(0, 4).map((t) => (
                  <li key={t.id} className="py-2 flex items-center justify-between gap-2">
                    <span className="truncate">{t.title}</span>
                    <span
                      className={`font-semibold tabular-nums shrink-0 ${
                        t.type === "INCOME" ? "text-[var(--income)]" : "text-[var(--expense)]"
                      }`}
                    >
                      {t.type === "INCOME" ? "+" : "-"}฿{t.amount.toLocaleString()}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </aside>
      </main>

      <nav className="md:hidden fixed inset-x-0 bottom-0 z-30 bg-[var(--brand)] text-[var(--on-brand)] flex items-center justify-around px-2 py-2 border-t border-white/15">
        {navItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            aria-current={item.active ? "page" : undefined}
            className={`px-3 py-1.5 rounded-xl text-xs font-medium ${
              item.active
                ? "bg-[var(--shell)] text-[var(--brand-deep)] font-semibold"
                : "text-[var(--shell)]/90"
            }`}
          >
            {item.label}
          </Link>
        ))}
        <button
          type="button"
          onClick={handleLogout}
          className="px-3 py-1.5 rounded-xl text-xs font-medium text-[var(--shell)]/90"
        >
          ออก
        </button>
      </nav>

      {budgetOpen && (
        <div className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-[24px] bg-[var(--panel)] p-5 space-y-4 border border-[var(--line)]">
            <h2 className="text-lg font-semibold text-[var(--ink)]">ตั้งงบประมาณเดือนนี้</h2>
            {budgetErr && (
              <div className="rounded-xl bg-[var(--tint)] px-3 py-2 text-xs text-[var(--brand-deep)]">
                {budgetErr}
              </div>
            )}
            <form onSubmit={saveBudgets} className="space-y-2.5">
              {modalCats.map((c) => (
                <div key={c.id} className="flex items-center justify-between gap-3">
                  <label htmlFor={`lim-${c.id}`} className="text-sm text-[var(--ink)]">
                    {c.name}
                  </label>
                  <input
                    id={`lim-${c.id}`}
                    type="number"
                    min="0"
                    step="any"
                    value={draftLimits[c.id] ?? ""}
                    onChange={(e) =>
                      setDraftLimits((prev) => ({ ...prev, [c.id]: e.target.value }))
                    }
                    placeholder="ไม่ตั้งงบ"
                    className="w-36 rounded-xl bg-[var(--soft)] text-[var(--ink)] px-3 py-1.5 text-sm tabular-nums"
                  />
                </div>
              ))}
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setBudgetOpen(false)}
                  className="rounded-full border border-[var(--line)] px-4 py-1.5 text-sm text-[var(--ink)]"
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  disabled={savingBudget}
                  className="rounded-full bg-[var(--brand)] text-[var(--on-brand)] px-4 py-1.5 text-sm font-semibold disabled:opacity-60"
                >
                  {savingBudget ? "กำลังบันทึก..." : "บันทึกงบประมาณ"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
