"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

function NavIcon({ name }: { name: "dashboard" | "add" | "history" | "goals" }) {
  if (name === "dashboard") {
    return (
      <svg
        viewBox="0 0 24 24"
        className="w-6 h-6"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M3 10.5L12 3l9 7.5" />
        <path d="M5 9.5V20a1 1 0 0 0 1 1h4v-6h4v6h4a1 1 0 0 0 1-1V9.5" />
      </svg>
    );
  }
  if (name === "add") {
    return (
      <svg
        viewBox="0 0 24 24"
        className="w-6 h-6"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <circle cx="12" cy="12" r="8.5" />
        <line x1="12" y1="8.2" x2="12" y2="15.8" />
        <line x1="8.2" y1="12" x2="15.8" y2="12" />
      </svg>
    );
  }
  if (name === "history") {
    return (
      <svg
        viewBox="0 0 24 24"
        className="w-6 h-6"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        aria-hidden="true"
      >
        <line x1="5" y1="7" x2="19" y2="7" />
        <line x1="5" y1="12" x2="15.5" y2="12" />
        <line x1="5" y1="17" x2="11.5" y2="17" />
      </svg>
    );
  }
  return (
    <svg
      viewBox="0 0 24 24"
      className="w-6 h-6"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="8.5" />
      <circle cx="12" cy="12" r="4.8" />
      <circle cx="12" cy="12" r="1.6" fill="currentColor" stroke="none" />
    </svg>
  );
}

const NAV_ITEMS: Array<{
  href: string;
  label: string;
  icon: "dashboard" | "add" | "history" | "goals";
}> = [
  { href: "/dashboard", label: "ภาพรวม", icon: "dashboard" },
  { href: "/add", label: "เพิ่ม", icon: "add" },
  { href: "/history", label: "ประวัติ", icon: "history" },
  { href: "/goals", label: "เป้าหมาย", icon: "goals" },
];

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [userName, setUserName] = useState("ผู้ใช้");

  useEffect(() => {
    if (pathname === "/login" || pathname === "/register" || pathname === "/") return;
    fetch("/api/dashboard", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        const name = data?.user?.name || data?.userName || data?.name;
        if (typeof name === "string" && name.trim()) {
          setUserName(name.trim());
        }
      })
      .catch(() => {});
  }, [pathname]);

  if (pathname === "/login" || pathname === "/register" || pathname === "/") {
    return null;
  }

  const initials = userName.slice(0, 2).toUpperCase();

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" }).catch(() => {});
    router.push("/login");
    router.refresh();
  }

  return (
    <aside className="fixed inset-y-0 left-0 z-40 flex w-[92px] flex-col items-center py-5 px-2 bg-[#B4272B] text-[#FFF3DC] select-none">
      <Link
        href="/dashboard"
        className="mb-5 flex flex-col items-center gap-1"
        title={userName}
      >
        <span className="w-12 h-12 rounded-2xl bg-[#FFF6E6] text-[#861A1E] font-bold text-base flex items-center justify-center shadow-sm">
          {initials}
        </span>
        <span className="text-[11px] font-medium text-[#FFF6E6]/95 max-w-[76px] truncate">
          {userName}
        </span>
      </Link>

      <nav className="flex flex-col items-center gap-3 w-full">
        {NAV_ITEMS.map((item) => {
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`w-[74px] py-3 rounded-[22px] flex flex-col items-center justify-center gap-1.5 text-xs tracking-wide transition ${
                active
                  ? "bg-[#FFF6E6] text-[#861A1E] font-semibold shadow-sm"
                  : "text-[#FFF6E6]/95 hover:bg-white/12 font-medium"
              }`}
            >
              <NavIcon name={item.icon} />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <button
        type="button"
        onClick={handleLogout}
        className="mt-auto mb-1 w-[74px] py-2.5 rounded-[22px] flex flex-col items-center justify-center gap-1.5 text-xs font-medium text-[#FFF6E6]/95 hover:bg-white/12 transition"
      >
        <svg
          viewBox="0 0 24 24"
          className="w-6 h-6"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M10 5H6.5A1.5 1.5 0 0 0 5 6.5v11A1.5 1.5 0 0 0 6.5 19H10" />
          <polyline points="15 8 19.5 12 15 16" />
          <line x1="10" y1="12" x2="19.5" y2="12" />
        </svg>
        <span>ออก</span>
      </button>
    </aside>
  );
}
