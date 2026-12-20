import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import bcrypt from 'bcryptjs';
import { prisma } from '@/lib/prisma';

const DEFAULT_CATEGORIES = [
  { name: 'อาหาร', type: 'EXPENSE' as const, icon: '🍜', color: '#B4272B' },
  { name: 'เดินทาง', type: 'EXPENSE' as const, icon: '🚌', color: '#55602B' },
  { name: 'ช้อปปิ้ง', type: 'EXPENSE' as const, icon: '🛍️', color: '#9C6615' },
  { name: 'ที่พัก', type: 'EXPENSE' as const, icon: '🏠', color: '#861A1E' },
  { name: 'บันเทิง', type: 'EXPENSE' as const, icon: '🍿', color: '#D97706' },
  { name: 'เงินเดือน', type: 'INCOME' as const, icon: '💰', color: '#55602B' },
];

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const name = String(body?.name ?? '').trim();
    const email = String(body?.email ?? '').trim().toLowerCase();
    const password = String(body?.password ?? '');

    if (!email || !password) {
      return NextResponse.json({ error: 'กรอกอีเมลและรหัสผ่านให้ครบถ้วน' }, { status: 400 });
    }
    if (password.length < 6) {
      return NextResponse.json({ error: 'รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร' }, { status: 400 });
    }

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json({ error: 'อีเมลนี้ถูกใช้งานแล้ว' }, { status: 409 });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
      data: {
        name: name || email.split('@')[0],
        email,
        password: hashedPassword,
        categories: {
          create: DEFAULT_CATEGORIES,
        },
      },
      select: { id: true, name: true, email: true },
    });

    const cookieStore = await cookies();
    cookieStore.set('meow_session', user.id, {
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24 * 7,
    });

    return NextResponse.json({ user }, { status: 201 });
  } catch (err) {
    console.error('Register error:', err);
    return NextResponse.json({ error: 'สมัครสมาชิกไม่สำเร็จ' }, { status: 500 });
  }
}
