export type Mood = "interested" | "sad" | "angry" | "happy";

export const MOOD_META: Record<
  Mood,
  {
    label: string;
    rule: string;
    bg: string;
    border: string;
    ink: string;
    img: string;
    title: string;
    sub: string;
  }
> = {
  interested: {
    label: "สนใจ",
    rule: "ใช้งบต่ำกว่า 80%",
    bg: "var(--mood-interested-bg)",
    border: "var(--line)",
    ink: "var(--mood-interested-ink)",
    img: "/images/cat-nomal/image.png",
    title: "ยังสบาย ๆ เหมียว",
    sub: "การเงินยังดีอยู่ จดต่อไปนะ!",
  },
  sad: {
    label: "เศร้า",
    rule: "ใช้งบ 80–100%",
    bg: "var(--mood-sad-bg)",
    border: "var(--line)",
    ink: "var(--mood-sad-ink)",
    img: "/images/cat-sad/image.png",
    title: "ใกล้เต็มงบแล้วนะ…",
    sub: "ลองชะลอการใช้จ่ายสักหน่อยไหม",
  },
  angry: {
    label: "โกรธ",
    rule: "ใช้เกินงบ",
    bg: "var(--mood-angry-bg)",
    border: "var(--line)",
    ink: "var(--mood-angry-ink)",
    img: "/images/cat-Angry/image.png",
    title: "เกินงบแล้ว!",
    sub: "ถึงเวลาคุมรายจ่ายอย่างจริงจัง",
  },
  happy: {
    label: "ดีใจ",
    rule: "ออมถึงเป้าแล้ว",
    bg: "var(--mood-happy-bg)",
    border: "var(--line)",
    ink: "var(--mood-happy-ink)",
    img: "/images/cat-happy/image.png",
    title: "ถึงเป้าหมายแล้ว เก่งมาก!",
    sub: "น้องแมวดีใจสุด ๆ ไปเลย",
  },
};

export function MeowCat({
  mood = "interested",
  className = "w-12 h-12",
  framed = true,
}: {
  mood?: Mood;
  className?: string;
  framed?: boolean;
}) {
  const m = MOOD_META[mood];

  return (
    <span
      style={
        framed
          ? {
              backgroundColor: "var(--cat-ring-bg)",
              borderColor: "var(--cat-ring-border)",
            }
          : undefined
      }
      className={`inline-flex items-center justify-center rounded-full overflow-hidden shrink-0 ${
        framed ? "border-2 shadow-xs" : ""
      } ${className}`}
    >
      <img
        src={m.img}
        alt={`น้องแมวทราย อารมณ์${m.label}`}
        className="w-full h-full object-contain p-1"
      />
    </span>
  );
}
