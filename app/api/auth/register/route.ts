import { NextResponse } from 'next/server';
import { z } from 'zod';
import bcrypt from 'bcryptjs';
import { prisma } from '@/lib/prisma';

const registerSchema = z.object({
  name: z.string().trim().min(2, 'กรุณากรอกชื่ออย่างน้อย 2 ตัวอักษร').max(60),
  email: z.string().trim().email('รูปแบบอีเมลไม่ถูกต้อง').toLowerCase(),
  password: z.string().min(6, 'รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร').max(100),
});

const DEFAULT_CATEGORIES = [
  { name: 'อาหาร', type: 'EXPENSE' as const, icon: '🍜', color: '#B4272B' },
  { name: 'เดินทาง', type: 'EXPENSE' as const, icon: '🚌', color: '#D8B98B' },
  { name: 'ช้อปปิ้ง', type: 'EXPENSE' as const, icon: '🛍️', color: '#861A1E' },
  { name: 'ที่พัก', type: 'EXPENSE' as const, icon: '🏠', color: '#75625A' },
  { name: 'บันเทิง', type: 'EXPENSE' as const, icon: '🎬', color: '#C93F38' },
  { name: 'เงินเดือน', type: 'INCOME' as const, icon: '💼', color: '#55602B' },
  { name: 'งานเสริม', type: 'INCOME' as const, icon: '✨', color: '#4E4C32' },
];

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = registerSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'ข้อมูลไม่ถูกต้อง' },
        { status: 400 }
      );
    }

    const { name, email, password } = parsed.data;

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json(
        { error: 'อีเมลนี้ถูกใช้งานแล้ว ลองเข้าสู่ระบบแทน' },
        { status: 409 }
      );
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await prisma.$transaction(async (tx) => {
      const createdUser = await tx.user.create({
        data: {
          name,
          email,
          password: hashedPassword,
        },
        select: {
          id: true,
          name: true,
          email: true,
          createdAt: true,
        },
      });

      await tx.category.createMany({
        data: DEFAULT_CATEGORIES.map((cat) => ({
          ...cat,
          userId: createdUser.id,
        })),
      });

      return createdUser;
    });

    return NextResponse.json({ message: 'สมัครสมาชิกสำเร็จ', user }, { status: 201 });
  } catch (err) {
    console.error('Register error:', err);
    return NextResponse.json(
      { error: 'เกิดข้อผิดพลาดฝั่งเซิร์ฟเวอร์' },
      { status: 500 }
    );
  }
}
