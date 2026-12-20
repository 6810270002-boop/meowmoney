import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';

const singleBudgetSchema = z.object({
  categoryId: z.string().trim().min(1, 'กรุณาเลือกหมวดหมู่'),
  limit: z.coerce.number().min(0, 'วงเงินงบประมาณต้องไม่ติดลบ').max(100000000),
  month: z.coerce.number().int().min(1).max(12).optional(),
  year: z.coerce.number().int().min(2020).max(2100).optional(),
});

const batchBudgetSchema = z.object({
  items: z.array(singleBudgetSchema).min(1).max(50),
});

const DEFAULT_EXPENSE_MAP: Record<string, { name: string; icon: string; color: string }> = {
  'default-exp-food': { name: 'อาหาร', icon: '🍜', color: '#B4272B' },
  'default-exp-trip': { name: 'เดินทาง', icon: '🚌', color: '#55602B' },
  'default-exp-shop': { name: 'ช้อปปิ้ง', icon: '🛍️', color: '#9C6615' },
  'default-exp-home': { name: 'ที่พัก', icon: '🏠', color: '#861A1E' },
  'default-exp-fun': { name: 'บันเทิง', icon: '🍿', color: '#D97706' },
};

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
    const startOfMonth = new Date(year, now.getMonth(), 1);
    const endOfMonth = new Date(year, now.getMonth() + 1, 1);

    const [categories, budgets, monthTx] = await Promise.all([
      prisma.category.findMany({
        where: { userId, type: 'EXPENSE' },
        orderBy: { name: 'asc' },
      }),
      prisma.budget.findMany({
        where: { userId, month, year },
        include: { category: true },
      }),
      prisma.transaction.findMany({
        where: {
          userId,
          type: 'EXPENSE',
          date: { gte: startOfMonth, lt: endOfMonth },
        },
      }),
    ]);

    const spentByCategory: Record<string, number> = {};
    for (const tx of monthTx) {
      spentByCategory[tx.categoryId] = (spentByCategory[tx.categoryId] || 0) + Number(tx.amount);
    }

    const existingNames = new Set(categories.map((c) => c.name));
    const mergedCategories = [
      ...categories,
      ...Object.entries(DEFAULT_EXPENSE_MAP)
        .filter(([, v]) => !existingNames.has(v.name))
        .map(([id, v]) => ({
          id,
          name: v.name,
          type: 'EXPENSE' as const,
          icon: v.icon,
          color: v.color,
        })),
    ];

    return NextResponse.json({
      month,
      year,
      categories: mergedCategories,
      budgets: budgets.map((b) => ({
        id: b.id,
        categoryId: b.categoryId,
        categoryName: b.category.name,
        icon: b.category.icon || '💰',
        limit: Number(b.limit),
        spent: spentByCategory[b.categoryId] || 0,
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
    const isBatch = Array.isArray(body?.items);
    const parsed = isBatch ? batchBudgetSchema.safeParse(body) : singleBudgetSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'ข้อมูลไม่ถูกต้อง' },
        { status: 400 }
      );
    }

    const now = new Date();
    const defaultMonth = now.getMonth() + 1;
    const defaultYear = now.getFullYear();
    const rawItems = isBatch
      ? (parsed.data as z.infer<typeof batchBudgetSchema>).items
      : [parsed.data as z.infer<typeof singleBudgetSchema>];

    // โหลดหมวดหมู่ของผู้ใช้ครั้งเดียว แทนที่จะ query ซ้ำในลูป
    const userCategories = await prisma.category.findMany({
      where: { userId, type: 'EXPENSE' },
    });
    const byId = new Map(userCategories.map((c) => [c.id, c]));
    const byName = new Map(userCategories.map((c) => [c.name, c]));

    const resolvedItems: Array<{
      category: (typeof userCategories)[number];
      limit: number;
      month: number;
      year: number;
    }> = [];

    for (const item of rawItems) {
      const month = item.month ?? defaultMonth;
      const year = item.year ?? defaultYear;
      let category = byId.get(item.categoryId);

      if (!category && DEFAULT_EXPENSE_MAP[item.categoryId]) {
        const preset = DEFAULT_EXPENSE_MAP[item.categoryId];
        category = byName.get(preset.name);
        if (!category) {
          category = await prisma.category.create({
            data: {
              userId,
              name: preset.name,
              type: 'EXPENSE',
              icon: preset.icon,
              color: preset.color,
            },
          });
          byId.set(category.id, category);
          byName.set(category.name, category);
        }
      }

      if (!category) {
        return NextResponse.json({ error: 'ไม่พบหมวดหมู่รายจ่ายที่เลือก' }, { status: 404 });
      }

      resolvedItems.push({ category, limit: Number(item.limit), month, year });
    }

    const savedBudgets = await prisma.$transaction(
      resolvedItems.map(({ category, limit, month, year }) =>
        prisma.budget.upsert({
          where: {
            userId_categoryId_month_year: {
              userId,
              categoryId: category.id,
              month,
              year,
            },
          },
          update: { limit: limit.toFixed(2) },
          create: {
            userId,
            categoryId: category.id,
            month,
            year,
            limit: limit.toFixed(2),
          },
          include: { category: true },
        })
      )
    );

    const formatted = savedBudgets.map((b) => ({
      id: b.id,
      categoryId: b.categoryId,
      categoryName: b.category.name,
      icon: b.category.icon || '💰',
      limit: Number(b.limit),
      spent: 0,
      month: b.month,
      year: b.year,
    }));

    return NextResponse.json(
      isBatch
        ? { message: 'บันทึกงบประมาณสำเร็จ', budgets: formatted }
        : { message: 'บันทึกงบประมาณสำเร็จ', budget: formatted[0] }
    );
  } catch (err) {
    console.error('POST /api/budgets error:', err);
    return NextResponse.json({ error: 'บันทึกงบประมาณไม่สำเร็จ' }, { status: 500 });
  }
}
