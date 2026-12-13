import type { Metadata } from "next";
import { Mali, Prompt } from "next/font/google";
import "./globals.css";

const mali = Mali({
  subsets: ["thai", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-mali",
});

const prompt = Prompt({
  subsets: ["thai", "latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-prompt",
});

export const metadata: Metadata = {
  title: "MeowMoney — ผู้ช่วยบันทึกรายรับ-รายจ่ายคู่ใจน้องแมว",
  description: "จัดการการเงินและดูแลอารมณ์น้องแมว Money Cat ไปด้วยกัน",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="th" className={`${mali.variable} ${prompt.variable}`}>
      <body className="font-(family-name:--font-prompt) antialiased bg-[#FEF6E1] text-[#5C5539]">
        {children}
      </body>
    </html>
  );
}

