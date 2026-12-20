import { Sidebar } from "./components/Sidebar";
import type { Metadata } from "next";
import { Prompt } from "next/font/google";
import "./globals.css";

const prompt = Prompt({
  subsets: ["thai", "latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-prompt",
});

export const metadata: Metadata = {
  title: "MeowMoney · จดรายรับรายจ่ายกับน้องแมวทราย",
  description: "บันทึกรายรับ-รายจ่าย ตั้งงบประมาณรายหมวด และวางเป้าหมายการออม",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="th" className={prompt.variable}>
      <body className="font-sans antialiased min-h-screen">
        <Sidebar />
        {children}
      </body>
    </html>
  );
}
