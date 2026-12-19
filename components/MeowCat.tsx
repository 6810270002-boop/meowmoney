export type Mood = "interested" | "sad" | "angry" | "happy";

export const MOOD_META: Record<
  Mood,
  { label: string; rule: string; bg: string; img: string; title: string; sub: string }
> = {
  interested: {
    label: "สนใจ",
    rule: "ใช้งบต่ำกว่า 80%",
    bg: "#F6E8CC",
    img: "/images/cat-nomal/image.png",
    title: "ยังสบาย ๆ เหมียว",
    sub: "การเงินยังดีอยู่ จดต่อไปนะ!",
  },
  sad: {
    label: "เศร้า",
    rule: "ใช้งบ 80–100%",
    bg: "#F7DEDB",
    img: "/images/cat-sad/image.png",
    title: "ใกล้เต็มงบแล้วนะ…",
    sub: "ลองชะลอการใช้จ่ายสักหน่อยไหม",
  },
  angry: {
    label: "โกรธ",
    rule: "ใช้เกินงบ",
    bg: "#F3C6BE",
    img: "/images/cat-Angry/image.png",
    title: "เกินงบแล้ว!",
    sub: "ถึงเวลาคุมรายจ่ายอย่างจริงจัง",
  },
  happy: {
    label: "ดีใจ",
    rule: "ออมถึงเป้าแล้ว",
    bg: "#DDE4BF",
    img: "/images/cat-happy/image.png",
    title: "ถึงเป้าหมายแล้ว เก่งมาก!",
    sub: "น้องแมวดีใจสุด ๆ ไปเลย",
  },

};

export function MeowCat({
  mood = "interested",
  className = "w-12 h-12",
}: {
  mood?: Mood;
  className?: string;
}) {
  const m = MOOD_META[mood];
  return (
    <img
      src={m.img}
      alt={`น้องแมวทราย อารมณ์${m.label}`}
      className={`object-cover rounded-full ${className}`}
    />
  );
}
