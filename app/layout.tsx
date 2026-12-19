import type { Metadata } from 'next';
import { Prompt } from 'next/font/google';
import './globals.css';

const prompt = Prompt({
  subsets: ['thai', 'latin'],
  weight: ['300', '400', '500', '600', '700'],
  variable: '--font-prompt',
});

export const metadata: Metadata = {
  title: 'MeowMoney — ผู้ช่วยออมเงินสไตล์มินิมอล',
  description: 'บันทึกรายรับ-รายจ่าย ตั้งงบประมาณรายหมวด และวางเป้าหมายการออม พร้อมน้องแมวทรายที่จะสะท้อนวินัยทางการเงินของคุณ',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="th" className={prompt.variable}>
      <body className="font-sans antialiased bg-[#FBF3E2] text-[#2F2420]">
        {children}
      </body>
    </html>
  );
}
