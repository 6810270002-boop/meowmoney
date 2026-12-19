import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';

const upsertBudgetSchema = z.object({
  categoryId: z.string().trim().min(1, 'กรุณาเลือกหมวดหมู่'),
  limit: z.coerce.number().positive('วงเงินงบประมาณต้องมากกว่า 0').max(100000000),
  month: z.coerce.number().int().min(1).max(12).optional(),
  year: z.coerce.number().int().min(2020).max(2100).optional(),
});

export async function GET() {
  try {
    const cookieStore = await cookies();
    const userId = cookieStore.get('meow_session')?.value;
    if (!userId) {
      return NextResponse.json({ error: 'กรุณาเข้าสู่ระบบก่อน' }, { status: 401 });
    }

    const now = new Date();
    const month = now.getMonth() + 1;
    const year = now.getFullYear();

    const [categories, budgets] = await Promise.all([
      prisma.category.findMany({
        where: { userId, type: 'EXPENSE' },
        orderBy: { name: 'asc' },
      }),
      prisma.budget.findMany({
        where: { userId, month, year },
        include: { category: true },
      }),
    ]);

    return NextResponse.json({
      month,
      year,
      categories,
      budgets: budgets.map((b) => ({
        id: b.id,
        categoryId: b.categoryId,
        categoryName: b.category.name,
        icon: b.category.icon || '💰',
        limit: Number(b.limit),
        month: b.month,
        year: b.year,
      })),
    });
  } catch (err) {
    console.error('GET /api/budgets error:', err);
    return NextResponse.json({ error: 'โหลดงบประมาณไม่สำเร็จ' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const cookieStore = await cookies();
    const userId = cookieStore.get('meow_session')?.value;
    if (!userId) {
      return NextResponse.json({ error: 'กรุณาเข้าสู่ระบบก่อน' }, { status: 401 });
    }

    const body = await req.json();
    const parsed = upsertBudgetSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'ข้อมูลไม่ถูกต้อง' },
        { status: 400 }
      );
    }

    const now = new Date();
    const month = parsed.data.month ?? now.getMonth() + 1;
    const year = parsed.data.year ?? now.getFullYear();
    const { categoryId, limit } = parsed.data;

    const category = await prisma.category.findFirst({
      where: { id: categoryId, userId, type: 'EXPENSE' },
    });
    if (!category) {
      return NextResponse.json({ error: 'ไม่พบหมวดหมู่รายจ่ายที่เลือก' }, { status: 404 });
    }

    const budget = await prisma.budget.upsert({
      where: {
        userId_categoryId_month_year: {
          userId,
          categoryId,
          month,
          year,
        },
      },
      update: { limit: limit.toFixed(2) },
      create: {
        userId,
        categoryId,
        month,
        year,
        limit: limit.toFixed(2),
      },
      include: { category: true },
    });

    return NextResponse.json({
      message: 'บันทึกงบประมาณสำเร็จ',
      budget: {
        id: budget.id,
        categoryId: budget.categoryId,
        categoryName: budget.category.name,
        icon: budget.category.icon || '💰',
        limit: Number(budget.limit),
        month: budget.month,
        year: budget.year,
      },
    });
  } catch (err) {
    console.error('POST /api/budgets error:', err);
    return NextResponse.json({ error: 'บันทึกงบประมาณไม่สำเร็จ' }, { status: 500 });
  }
}
