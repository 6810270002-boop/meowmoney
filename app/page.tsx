import Link from 'next/link';

type Mood = 'happy' | 'interested' | 'sad' | 'angry';

function SandCat({ mood = 'happy', className = '' }: { mood?: Mood; className?: string }) {
  const ink = '#3B3622';
  const tan = '#E2C79B';
  const earTilt = { interested: 0, happy: 0, sad: 11, angry: 16 }[mood];

  return (
    <svg viewBox="0 0 200 190" className={className} xmlns="http://www.w3.org/2000/svg" aria-label="น้องแมวทราย MeowMoney">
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

const MOODS: { mood: Mood; title: string; badge: string; desc: string; border: string; bg: string; text: string }[] = [
  {
    mood: 'happy',
    title: 'แฮปปี้',
    badge: 'HAPPY',
    desc: 'คุมงบได้ดี มีเงินเหลือออมและทำตามเป้าหมายได้สำเร็จ',
    border: 'border-[#B9D7C5]',
    bg: 'bg-[#EEF8F1]',
    text: 'text-[#2D6A4F]',
  },
  {
    mood: 'interested',
    title: 'สนใจเป้าหมาย',
    badge: 'INTERESTED',
    desc: 'กำลังเริ่มต้นวางแผน ตั้งงบประมาณ และเริ่มออมเงิน',
    border: 'border-[#E6D5A9]',
    bg: 'bg-[#FCF6E6]',
    text: 'text-[#9C6615]',
  },
  {
    mood: 'sad',
    title: 'กังวลใจ',
    badge: 'SAD',
    desc: 'ใช้จ่ายเกิน 80% ของงบที่ตั้งไว้แล้ว ต้องระวังหน่อยนะ',
    border: 'border-[#EBC3CC]',
    bg: 'bg-[#FDF0F3]',
    text: 'text-[#A42848]',
  },
  {
    mood: 'angry',
    title: 'โกรธแล้วนะ',
    badge: 'ANGRY',
    desc: 'รายจ่ายทะลุเพดานงบประมาณที่กำหนดไว้แล้ว!',
    border: 'border-[#EBB8B8]',
    bg: 'bg-[#FCEAEA]',
    text: 'text-[#B4272B]',
  },
];

export default function HomePage() {
  return (
    <div className="min-h-screen bg-[#FFFDF8] text-[#2F2420] flex flex-col">
      {/* แถบเมนูด้านบน */}
      <header className="sticky top-0 z-20 bg-[#FBF3E2]/95 backdrop-blur border-b border-[#EADBBF]/60">
        <div className="max-w-6xl mx-auto px-6 py-3.5 flex items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-full bg-[#B4272B] grid place-items-center">
              <SandCat mood="happy" className="w-7 h-7" />
            </span>
            <span className="text-xl font-bold text-[#861A1E] tracking-tight">MeowMoney</span>
          </Link>

          <nav className="hidden sm:flex items-center gap-6 text-sm font-medium text-[#4E4037]">
            <a href="#how-it-works" className="hover:text-[#B4272B] transition">
              วิธีใช้งาน
            </a>
            <a href="#cat-moods" className="hover:text-[#B4272B] transition">
              อารมณ์น้องแมว
            </a>
            <Link href="/login" className="hover:text-[#B4272B] transition">
              เข้าสู่ระบบ
            </Link>
          </nav>

          <Link
            href="/login"
            className="bg-[#B4272B] text-[#FFF3DC] text-sm font-semibold px-5 py-2 rounded-full hover:bg-[#861A1E] transition shadow-sm"
          >
            เริ่มต้นใช้งานฟรี
          </Link>
        </div>
      </header>

      {/* ส่วนหัว Hero */}
      <section className="bg-[#F9EED7] relative overflow-hidden">
        <div className="max-w-6xl mx-auto px-6 py-16 md:py-24 grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
          <div className="space-y-6 text-center md:text-left">
            <span className="inline-block bg-[#F2DFC4] text-[#9C3D2D] text-xs font-semibold px-4 py-1.5 rounded-full">
              ผู้ช่วยออมเงินสไตล์มินิมอล
            </span>

            <h1 className="text-4xl md:text-5xl font-bold leading-tight text-[#4E4037]">
              จัดการเงินให้เป็นเรื่องง่าย
              <br />
              และอบอุ่นไปกับ{' '}
              <span className="text-[#C93F38]">น้องแมว</span>
              <br />
              <span className="text-[#C93F38]">Money Cat</span>
            </h1>

            <p className="text-base text-[#75625A] max-w-lg mx-auto md:mx-0 leading-relaxed">
              บันทึกรายรับ-รายจ่าย ตั้งงบประมาณรายหมวดหมู่ และวางเป้าหมายการออม
              พร้อมติดตามอารมณ์ของน้องแมวที่จะเปลี่ยนไปตามวินัยทางการเงินของคุณ
            </p>

            <div className="flex flex-wrap items-center justify-center md:justify-start gap-3 pt-2">
              <Link
                href="/login"
                className="bg-[#B4272B] text-[#FFF3DC] font-semibold px-7 py-3 rounded-full hover:bg-[#861A1E] transition shadow-sm"
              >
                สมัครใช้งานวันนี้
              </Link>
              <Link
                href="/dashboard"
                className="bg-[#FFFDF8] text-[#4E4037] border border-[#EADBBF] font-semibold px-7 py-3 rounded-full hover:border-[#B4272B] transition"
              >
                ทดลองดูหน้า Dashboard
              </Link>
            </div>
          </div>

          {/* วงกลมน้องแมวทราย */}
          <div className="flex flex-col items-center justify-center">
            <div className="relative w-72 h-72 sm:w-80 sm:h-80 rounded-full bg-[#FBF3E2] border-4 border-white shadow-md grid place-items-center p-6">
              <SandCat mood="happy" className="w-52 h-52 sm:w-60 sm:h-60" />
              <span className="absolute -bottom-3 bg-[#FFFDF8] border border-[#EADBBF] text-[#B4272B] text-sm font-semibold px-5 py-1.5 rounded-full shadow-sm whitespace-nowrap">
                คุมงบดี เหมียวแฮปปี้!
              </span>
            </div>
          </div>
        </div>

        {/* เส้นโค้งคั่นด้านล่าง Hero */}
        <svg viewBox="0 0 1440 70" className="w-full h-10 md:h-14 block fill-[#FFFDF8]" preserveAspectRatio="none">
          <path d="M0,35 C360,80 1080,0 1440,45 L1440,70 L0,70 Z" />
        </svg>
      </section>

      {/* ส่วนที่ 2: วิธีใช้งาน 4 ขั้นตอน */}
      <section id="how-it-works" className="py-16 md:py-20 bg-[#FFFDF8]">
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-3xl font-bold text-[#4E4037]">
              ใช้งานง่ายและดีต่อสุขภาพทางการเงิน
            </h2>
            <p className="text-sm text-[#75625A] mt-2">
              เริ่มต้นดูแลกระเป๋าเงินของคุณได้ใน 4 ขั้นตอนง่ายๆ
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {STEPS.map((s) => (
              <div
                key={s.num}
                className="bg-[#FCF7EC] border border-[#EADBBF] rounded-3xl p-6 text-center flex flex-col items-center gap-3 hover:shadow-sm transition"
              >
                <span className="w-11 h-11 rounded-full bg-[#B4272B] text-[#FFF3DC] font-bold text-lg grid place-items-center">
                  {s.num}
                </span>
                <h3 className="font-bold text-base text-[#4E4037]">{s.title}</h3>
                <p className="text-sm text-[#75625A] leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ส่วนที่ 3: อารมณ์ของน้องแมว (เอาเสียงตอบรับจากผู้ใช้งานออกแล้ว) */}
      <section id="cat-moods" className="py-16 md:py-20 bg-[#FBF3E2] border-t border-[#EADBBF]/60">
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-3xl font-bold text-[#4E4037]">
              อารมณ์ของน้องแมวตามสถานะการเงิน
            </h2>
            <p className="text-sm text-[#75625A] mt-2">
              น้องแมวจะคอยสะท้อนสุขภาพทางการเงินของคุณแบบเรียลไทม์
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {MOODS.map((m) => (
              <div
                key={m.mood}
                className={`${m.bg} border ${m.border} rounded-3xl p-6 flex flex-col items-center text-center gap-3`}
              >
                <SandCat mood={m.mood} className="w-24 h-24" />
                <div className={`font-bold text-base ${m.text}`}>
                  {m.title} <span className="text-xs font-semibold opacity-80">({m.badge})</span>
                </div>
                <p className="text-sm text-[#4E4037]/85 leading-relaxed">{m.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ส่วนท้าย Footer */}
      <footer className="bg-[#EFDEC0] border-t border-[#E3CFA9] py-10 text-center mt-auto">
        <div className="max-w-4xl mx-auto px-6 space-y-2.5">
          <p className="text-base font-bold text-[#4E4037]">
            MeowMoney — เพื่อนคู่ใจเรื่องการออมเงินของคุณ
          </p>
          <p className="text-xs text-[#75625A]">© 2026 MeowMoney</p>
          <div className="pt-2 flex justify-center gap-6 text-xs font-medium text-[#4E4037]">
            <Link href="/login" className="hover:text-[#B4272B] transition">
              เข้าสู่ระบบ
            </Link>
            <Link href="/dashboard" className="hover:text-[#B4272B] transition">
              หน้า Dashboard
            </Link>
            <a href="#how-it-works" className="hover:text-[#B4272B] transition">
              วิธีใช้งาน
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
