"use client";
import Link from "next/link";
import React from "react";
export default function WelcomePage() {
  return (
    <div className="min-h-screen bg-[#FEF6E1] text-[#5C5539]">
      {/* 1. แถบเมนูด้านบน */}
      <header className="sticky top-0 z-50 border-b border-[#644F37]/10 bg-[#FEF6E1]/95 py-3.5 backdrop-blur-md">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#C3423C] text-sm font-bold 
text-[#FEF6E1]">
              (=^･ω･^=)
            </span>
            <span className="font-(family-name:--font-mali) text-xl font-bold tracking-tight text-[#C3423C]">
              MeowMoney
            </span>
          </Link>
          <nav className="hidden items-center gap-6 text-xs font-semibold md:flex">
            <a href="#how-it-works" className="transition hover:text-[#C3423C]">
              วิธีใช้งาน
            </a>
            <a href="#cat-moods" className="transition hover:text-[#C3423C]">
              อารมณ์น้องแมว
            </a>
            <a href="#reviews" className="transition hover:text-[#C3423C]">
              รีวิวผู ้ใช้งาน
            </a>
            <Link href="/login" className="transition hover:text-[#C3423C]">
              เข้าสู่ระบบ
            </Link>
          </nav>
          <Link
            href="/login"
            className="rounded-full bg-[#C3423C] px-5 py-2 text-xs font-semibold text-[#FEF6E1] shadow-sm transition 
hover:bg-[#A9342F]"
          >
            เริ ่มต้นใช้งานฟรี
          </Link>
        </div>
      </header>
      {/* 2. ส่วนต้อนรับหลัก (Hero Section) */}
      <section className="relative overflow-hidden bg-linear-to-b from-[#FEF6E1] to-[#F5E3C3] pt-12 pb-24">
        <div className="mx-auto max-w-5xl px-6">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            <div className="space-y-5 lg:col-span-7">
              <span className="inline-block rounded-full border border-[#C3423C]/25 bg-[#C3423C]/10 px-4 py-1 text-xs 
font-semibold text-[#C3423C]">
                ผู้ช่วยออมเงินสไตล์มินิมอล
              </span>
              <h1 className="font-(family-name:--font-mali) text-3xl font-bold leading-snug text-[#5C5539] 
md:text-4xl">
                จัดการเงินให้เป็นเรื่องง่าย <br />
                และอบอุ่นไปกับ{" "}
                <span className="text-[#C3423C]">น้องแมว Money Cat</span>
              </h1>
              <p className="max-w-lg text-sm leading-relaxed text-[#644F37]">
                บันทึกรายรับ-รายจ่าย ตั้งงบประมาณรายหมวดหมู่ และวางเป้าหมายการออม
                พร้อมติดตามอารมณ์ของน้องแมวที่จะเปลี่ยนไปตามวินัยทางการเงินของคุณ
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link
                  href="/login"
                  className="rounded-full bg-[#C3423C] px-6 py-2.5 text-sm font-semibold text-[#FEF6E1] shadow-sm 
transition hover:bg-[#A9342F]"
                >
                  สมัครใช้งานวันนี้
                </Link>
                <Link
                  href="/dashboard"
                  className="rounded-full border border-[#5C5539]/30 bg-white/90 px-6 py-2.5 text-sm font-semibold 
text-[#5C5539] transition hover:bg-white"
                >
                  ทดลองดูหน้า Dashboard
                </Link>
              </div>
            </div>
            {/* กรอบรูปน้องแมวทราย */}
            <div className="flex justify-center lg:col-span-5">
              <div className="relative">
                <div className="h-64 w-64 overflow-hidden rounded-full border-4 border-white bg-[#FFF2DA] shadow-md 
md:h-72 md:w-72">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/money-cat.png"
                    alt="น้องแมวทราย MeowMoney"
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="absolute -bottom-3 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full border 
border-[#644F37]/15 bg-white px-4 py-1.5 text-xs font-semibold text-[#C3423C] shadow-sm">
                  คุมงบดี เหมียวแฮปปี ้!
                </div>
              </div>
            </div>
          </div>
        </div>
        {/* เส้นคลื ่นเนินทรายเชื ่อมไปยังส่วนถัดไป */}
        <div className="absolute bottom-0 left-0 w-full overflow-hidden leading-none">
          <svg
            viewBox="0 0 1200 120"
            preserveAspectRatio="none"
            className="relative block h-12 w-full text-[#FFFDF9]"
          >
            <path
              d="M0,64 C320,120 640,10 960,64 L1200,40 L1200,120 L0,120 Z"
              fill="currentColor"
            />
          </svg>
        </div>
      </section>
      {/* 3. ส่วนแนะนาการใช้งาน 4 ขั ้นตอน */}
      <section id="how-it-works" className="bg-[#FFFDF9] py-16">
        <div className="mx-auto max-w-5xl px-6">
          <div className="mb-10 text-center">
            <h2 className="font-(family-name:--font-mali) text-2xl font-bold text-[#5C5539] md:text-3xl">
              ใช้งานง่ายและดีต่อสุขภาพทางการเงิน
            </h2>
            <p className="mt-2 text-xs text-[#644F37] md:text-sm">
              เริ ่มต้นดูแลกระเป๋าเงินของคุณได้ใน 4 ขั ้นตอนง่ายๆ
            </p>
          </div>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-3xl border border-[#644F37]/15 bg-[#FEF6E1]/60 p-6 text-center">
              <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-[#C3423C] font
[family-name:var(--font-mali)] text-base font-bold text-[#FEF6E1]">
                1
              </div>
              <h3 className="font-(family-name:--font-mali) text-base font-bold text-[#5C5539]">
                บันทึกรายรับ-รายจ่าย
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-[#644F37]">
                จดบันทึกค่าใช้จ่ายประจาวันได้รวดเร็ว พร้อมแยกหมวดหมู ่ชัดเจน
              </p>
            </div>
            <div className="rounded-3xl border border-[#644F37]/15 bg-[#FEF6E1]/60 p-6 text-center">
              <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-[#C3423C] font
[family-name:var(--font-mali)] text-base font-bold text-[#FEF6E1]">
                2
              </div>
              <h3 className="font-(family-name:--font-mali) text-base font-bold text-[#5C5539]">
                ตั ้งงบประมาณรายหมวด
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-[#644F37]">
                กาหนดเพดานค่าใช้จ่ายแต่ละหมวดหมู ่ เพื ่อป้องกันการใช้เงินเกินตัว
              </p>
            </div>
            <div className="rounded-3xl border border-[#644F37]/15 bg-[#FEF6E1]/60 p-6 text-center">
              <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-[#C3423C] font
[family-name:var(--font-mali)] text-base font-bold text-[#FEF6E1]">
                3
              </div>
              <h3 className="font-(family-name:--font-mali) text-base font-bold text-[#5C5539]">
                ออมเงินตามเป้าหมาย
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-[#644F37]">
                สร้างกระปุกเป้าหมายการออม ค่อยๆ หยอดเงินสะสมจนครบตามฝัน
              </p>
            </div>
            <div className="rounded-3xl border border-[#644F37]/15 bg-[#FEF6E1]/60 p-6 text-center">
              <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-[#C3423C] font
[family-name:var(--font-mali)] text-base font-bold text-[#FEF6E1]">
                4
              </div>
              <h3 className="font-(family-name:--font-mali) text-base font-bold text-[#5C5539]">
                ติดตามอารมณ์น้องแมว
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-[#644F37]">
                อารมณ์ของน้องแมวจะเปลี ่ยนไปตามวินัยการออมและการใช้จ่ายของคุณ
              </p>
            </div>
          </div>
        </div>
      </section>
      {/* 4. ส่วนรีวิว & ระดับอารมณ์น้องแมว */}
      <section id="reviews" className="bg-[#FEF6E1] py-16">
        <div className="mx-auto max-w-5xl px-6">
          <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12">
            {/* ฝั ่งซ้าย: เสียงตอบรับจากผู ้ใช้งาน */}
            <div className="space-y-4 lg:col-span-6">
              <h2 className="font-(family-name:--font-mali) text-2xl font-bold text-[#5C5539]">
                เสียงตอบรับจากผู ้ใช้งานจริง
              </h2>
              <p className="text-xs text-[#644F37]">
                ประสบการณ์จากเพื ่อนๆ ที ่ฝึกวินัยการออมไปพร้อมกับน้องแมว
              </p>
              <div className="space-y-4 pt-2">
                <div className="rounded-2xl border border-[#644F37]/15 bg-white p-5 shadow-sm">
                  <p className="text-xs leading-relaxed text-[#644F37]">
                    &quot;ตั ้งแต่ใช้ MeowMoney ทาให้คิดก่อนซื ้อของมากขึ ้นเลยค่ะ
                    เพราะกลัวน้องแมวโกรธ ตอนนี้เก็บเงินได้ตามเป้าหมายแล้ว!&quot;
                  </p>
                  <p className="mt-2.5 text-xs font-bold text-[#C3423C]">
                    — น้องบี, นักศึกษา
                  </p>
                </div>
                <div className="rounded-2xl border border-[#644F37]/15 bg-white p-5 shadow-sm">
                  <p className="text-xs leading-relaxed text-[#644F37]">
                    &quot;ชอบระบบตั ้งงบประมาณรายหมวดมาก แถบสีเตือนดูเข้าใจง่าย
                    ทาให้รู ้ทันทีว่าเดือนนี้ค่าอาหารใกล้เต็มงบหรือยัง&quot;
                  </p>
                  <p className="mt-2.5 text-xs font-bold text-[#C3423C]">
                    — คุณต้น, ฟรีแลนซ์
                  </p>
                </div>
              </div>
            </div>
            {/* ฝั ่งขวา: 4 อารมณ์ของน้องแมว */}
            <div id="cat-moods" className="space-y-4 lg:col-span-6">
              <h2 className="font-(family-name:--font-mali) text-2xl font-bold text-[#5C5539]">
                อารมณ์ของน้องแมวตามสถานะการเงิน
              </h2>
              <p className="text-xs text-[#644F37]">
                น้องแมวจะคอยสะท้อนสุขภาพทางการเงินของคุณแบบเรียลไทม์
              </p>
              <div className="space-y-3 pt-2">
                <div className="flex items-center justify-between rounded-2xl border border-emerald-200 bg-white px-4 
py-3.5 shadow-sm">
                  <span className="font-(family-name:--font-mali) text-xs font-bold text-emerald-700">
                    ( =^･ω･^= )♡ แฮปปี ้ (HAPPY)
                  </span>
                  <span className="text-xs font-medium text-[#644F37]">
                    คุมงบได้ดี มีเงินเหลือออมตามเป้า
                  </span>
                </div>
                <div className="flex items-center justify-between rounded-2xl border border-amber-200 bg-white px-4 
py-3.5 shadow-sm">
                  <span className="font-(family-name:--font-mali) text-xs font-bold text-amber-700">
                    ( =^･ｪ･^= )? สนใจเป้าหมาย (INTERESTED)
                  </span>
                  <span className="text-xs font-medium text-[#644F37]">
                    กาลังเริ ่มต้นวางแผนและตั ้งเป้าหมายออม
                  </span>
                </div>
                <div className="flex items-center justify-between rounded-2xl border border-rose-200 bg-white px-4 
py-3.5 shadow-sm">
                  <span className="font-(family-name:--font-mali) text-xs font-bold text-rose-700">
                    ( =;ω;= ) กังวลใจ (SAD)
                  </span>
                  <span className="text-xs font-medium text-[#644F37]">
                    ใช้จ่ายเกิน 80% ของงบที ่ตั ้งไว้แล้ว
                  </span>
                </div>
                <div className="flex items-center justify-between rounded-2xl border border-red-300 bg-red-50/80 px-4 
py-3.5 shadow-sm">
                  <span className="font-(family-name:--font-mali) text-xs font-bold text-[#C3423C]">
                    ( &gt;`ω´&lt; )# โกรธแล้วนะ (ANGRY)
                  </span>
                  <span className="text-xs font-medium text-[#C3423C]">
                    รายจ่ายทะลุเพดานงบประมาณที ่กาหนด!
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
      {/* 5. ส่วนท้ายเว็บ (Footer) */}
      <footer className="border-t border-[#644F37]/15 bg-[#F2DFC1] py-10">
        <div className="mx-auto max-w-5xl px-6 text-center">
          <p className="font-(family-name:--font-mali) text-lg font-bold text-[#5C5539]">
            MeowMoney — เพื ่อนคู ่ใจเรื ่องการออมเงินของคุณ
          </p>
          <p className="mt-1.5 text-xs text-[#644F37]">
            © {new Date().getFullYear()} MeowMoney. สงวนลิขสิทธิ์.
          </p>
          <div className="mt-4 flex justify-center gap-6 text-xs font-semibold text-[#5C5539]">
            <Link href="/login" className="hover:text-[#C3423C]">
              เข้าสู่ระบบ
            </Link>
            <Link href="/dashboard" className="hover:text-[#C3423C]">
              หน้า Dashboard
            </Link>
            <a href="#how-it-works" className="hover:text-[#C3423C]">
              คู่มือการใช้งาน
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}