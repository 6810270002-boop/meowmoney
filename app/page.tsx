import Link from 'next/link';
import { MeowCat, type Mood } from '@/components/MeowCat';

const STEPS = [
  {
    num: 1,
    title: 'บันทึกรายรับ-รายจ่าย',
    desc: 'จดบันทึกค่าใช้จ่ายประจำวันได้รวดเร็ว พร้อมแยกหมวดหมู่ชัดเจน',
  },
  {
    num: 2,
    title: 'ตั้งงบประมาณรายหมวด',
    desc: 'กำหนดเพดานค่าใช้จ่ายแต่ละหมวดหมู่ เพื่อป้องกันการใช้เงินเกินตัว',
  },
  {
    num: 3,
    title: 'ออมเงินตามเป้าหมาย',
    desc: 'สร้างกระปุกเป้าหมายการออม ค่อยๆ หยอดเงินสะสมจนครบตามฝัน',
  },
  {
    num: 4,
    title: 'ติดตามอารมณ์น้องแมว',
    desc: 'อารมณ์ของน้องแมวจะเปลี่ยนไปตามวินัยการออมและการใช้จ่ายของคุณ',
  },
];

const MOODS: {
  mood: Mood;
  title: string;
  badge: string;
  desc: string;
}[] = [
  {
    mood: 'happy',
    title: 'แฮปปี้',
    badge: 'HAPPY',
    desc: 'คุมงบได้ดี มีเงินเหลือออมและทำตามเป้าหมายได้สำเร็จ',
  },
  {
    mood: 'interested',
    title: 'สนใจเป้าหมาย',
    badge: 'INTERESTED',
    desc: 'กำลังเริ่มต้นวางแผน ตั้งงบประมาณ และเริ่มออมเงิน',
  },
  {
    mood: 'sad',
    title: 'กังวลใจ',
    badge: 'SAD',
    desc: 'ใช้จ่ายเกิน 80% ของงบที่ตั้งไว้แล้ว ต้องระวังหน่อยนะ',
  },
  {
    mood: 'angry',
    title: 'โกรธแล้วนะ',
    badge: 'ANGRY',
    desc: 'รายจ่ายทะลุเพดานงบประมาณที่กำหนดไว้แล้ว!',
  },
];

export default function HomePage() {
  return (
    <div className="min-h-screen bg-[var(--panel)] text-[var(--ink)] flex flex-col">
      <header className="sticky top-0 z-20 bg-[var(--shell)]/95 backdrop-blur border-b border-[var(--line)]">
        <div className="max-w-6xl mx-auto px-6 py-3.5 flex items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-full bg-[var(--cat-ring-bg)] border border-[var(--line)] grid place-items-center overflow-hidden p-0.5">
              <MeowCat mood="happy" framed={false} className="w-full h-full" />
            </span>
            <span className="text-xl font-bold text-[var(--brand-deep)] tracking-tight">
              MeowMoney
            </span>
          </Link>

          <nav className="hidden sm:flex items-center gap-6 text-sm font-medium text-[var(--ink)]">
            <a href="#how-it-works" className="hover:text-[var(--brand)] transition">
              วิธีใช้งาน
            </a>
            <a href="#cat-moods" className="hover:text-[var(--brand)] transition">
              อารมณ์น้องแมว
            </a>
            <Link href="/login" className="hover:text-[var(--brand)] transition">
              เข้าสู่ระบบ
            </Link>
          </nav>

          <Link href="/login" className="mm-btn text-sm px-5 py-2">
            เริ่มใช้งาน
          </Link>
        </div>
      </header>

      <section className="bg-[var(--shell)] relative overflow-hidden">
        <div className="max-w-6xl mx-auto px-6 py-16 md:py-24 grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
          <div className="space-y-6 text-center md:text-left">
            <span className="inline-block bg-[var(--soft)] text-[var(--brand)] text-xs font-semibold px-4 py-1.5 rounded-full">
              ผู้ช่วยออมเงินสไตล์มินิมอล
            </span>

            <h1 className="text-4xl md:text-5xl font-bold leading-tight text-[var(--ink)]">
              จัดการเงินให้เป็นเรื่องง่าย
              <br />
              และอบอุ่นไปกับ{' '}
              <span className="text-[var(--brand)]">น้องแมว</span>
              <br />
              <span className="text-[var(--brand)]">Money Cat</span>
            </h1>

            <p className="text-base text-[var(--muted)] max-w-lg mx-auto md:mx-0 leading-relaxed">
              บันทึกรายรับ-รายจ่าย ตั้งงบประมาณรายหมวดหมู่ และวางเป้าหมายการออม
              พร้อมติดตามอารมณ์ของน้องแมวที่จะเปลี่ยนไปตามวินัยทางการเงินของคุณ
            </p>

            <div className="flex flex-wrap items-center justify-center md:justify-start gap-3 pt-2">
              <Link href="/login" className="mm-btn px-7 py-3">
                เริ่มใช้งาน
              </Link>
            </div>
          </div>

          <div className="flex flex-col items-center justify-center">
            <div className="relative w-72 h-72 sm:w-80 sm:h-80 rounded-full bg-[var(--cat-ring-bg)] border-4 border-[var(--line)] shadow-md grid place-items-center p-6 mm-bob">
              <MeowCat
                mood="happy"
                framed={false}
                className="w-56 h-56 sm:w-64 sm:h-64"
              />
              <span className="absolute -bottom-3 bg-[var(--surface)] border border-[var(--line)] text-[var(--brand)] text-sm font-semibold px-5 py-1.5 rounded-full shadow-sm whitespace-nowrap">
                คุมงบดี เหมียวแฮปปี้!
              </span>
            </div>
          </div>
        </div>

        <svg
          viewBox="0 0 1440 70"
          className="w-full h-10 md:h-14 block fill-[var(--panel)]"
          preserveAspectRatio="none"
        >
          <path d="M0,35 C360,80 1080,0 1440,45 L1440,70 L0,70 Z" />
        </svg>
      </section>

      <section id="how-it-works" className="py-16 md:py-20 bg-[var(--panel)]">
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-3xl font-bold text-[var(--ink)]">
              ใช้งานง่ายและดีต่อสุขภาพทางการเงิน
            </h2>
            <p className="text-sm text-[var(--muted)] mt-2">
              เริ่มต้นดูแลกระเป๋าเงินของคุณได้ใน 4 ขั้นตอนง่ายๆ
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {STEPS.map((s) => (
              <div
                key={s.num}
                className="mm-tile bg-[var(--shell)] border border-[var(--line)] rounded-3xl p-6 text-center flex flex-col items-center gap-3"
              >
                <span className="w-11 h-11 rounded-full bg-[var(--brand)] text-[var(--on-brand)] font-bold text-lg grid place-items-center">
                  {s.num}
                </span>
                <h3 className="font-bold text-base text-[var(--ink)]">{s.title}</h3>
                <p className="text-sm text-[var(--muted)] leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="cat-moods" className="py-16 md:py-20 bg-[var(--shell)] border-t border-[var(--line)]">
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-3xl font-bold text-[var(--ink)]">
              อารมณ์ของน้องแมวตามสถานะการเงิน
            </h2>
            <p className="text-sm text-[var(--muted)] mt-2">
              น้องแมวจะคอยสะท้อนสุขภาพทางการเงินของคุณแบบเรียลไทม์
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {MOODS.map((m) => (
              <div
                key={m.mood}
                className={`mood-card ${m.mood} p-6 flex flex-col items-center text-center gap-3`}
              >
                <MeowCat mood={m.mood} className="w-24 h-24" />
                <div className="font-bold text-base">
                  {m.title}{' '}
                  <span className="text-xs font-semibold opacity-80">({m.badge})</span>
                </div>
                <p className="text-sm text-[var(--ink)]/85 leading-relaxed">{m.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <footer className="bg-[var(--soft)] border-t border-[var(--line)] py-10 text-center mt-auto">
        <div className="max-w-4xl mx-auto px-6 space-y-2.5">
          <p className="text-base font-bold text-[var(--ink)]">
            MeowMoney — เพื่อนคู่ใจเรื่องการออมเงินของคุณ
          </p>
          <p className="text-xs text-[var(--muted)]">© 2026 MeowMoney</p>
          <div className="pt-2 flex justify-center gap-6 text-xs font-medium text-[var(--ink)]">
            <Link href="/login" className="hover:text-[var(--brand)] transition">
              เข้าสู่ระบบ
            </Link>
            <a href="#how-it-works" className="hover:text-[var(--brand)] transition">
              วิธีใช้งาน
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
