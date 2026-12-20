import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';

const createTxSchema = z.object({
  title: z.string().trim().min(1, 'กรุณากรอกชื่อรายการ').max(80),
  amount: z.coerce.number().positive('จำนวนเงินต้องมากกว่า 0').max(100000000),
  type: z.enum(['INCOME', 'EXPENSE']),
  categoryId: z.string().trim().min(1, 'กรุณาเลือกหมวดหมู่'),
  note: z.string().trim().max(200).optional().nullable(),
  date: z.string().optional(),
});

const DEFAULT_CATEGORIES = [
  { id: 'default-exp-food', name: 'อาหาร', type: 'EXPENSE' as const, icon: '🍜', color: '#B4272B' },
  { id: 'default-exp-trip', name: 'เดินทาง', type: 'EXPENSE' as const, icon: '🚌', color: '#55602B' },
  { id: 'default-exp-shop', name: 'ช้อปปิ้ง', type: 'EXPENSE' as const, icon: '🛍️', color: '#9C6615' },
  { id: 'default-exp-home', name: 'ที่พัก', type: 'EXPENSE' as const, icon: '🏠', color: '#861A1E' },
  { id: 'default-exp-fun', name: 'บันเทิง', type: 'EXPENSE' as const, icon: '🍿', color: '#D97706' },
  { id: 'default-salary', name: 'เงินเดือน', type: 'INCOME' as const, icon: '💼', color: '#2D6A4F' },
  { id: 'default-side', name: 'งานเสริม', type: 'INCOME' as const, icon: '✨', color: '#9C6615' },
  { id: 'default-bonus', name: 'โบนัส', type: 'INCOME' as const, icon: '🎁', color: '#D97706' },
  { id: 'default-sell', name: 'ขายของ', type: 'INCOME' as const, icon: '🛍️', color: '#B45309' },
  { id: 'default-invest', name: 'เงินปันผล / ลงทุน', type: 'INCOME' as const, icon: '📈', color: '#2D6A4F' },
  { id: 'default-family', name: 'ครอบครัวให้', type: 'INCOME' as const, icon: '💝', color: '#C93F38' },
  { id: 'default-refund', name: 'เงินคืน / แคชแบ็ก', type: 'INCOME' as const, icon: '💸', color: '#4E4C32' },
  { id: 'default-other-in', name: 'รายรับอื่นๆ', type: 'INCOME' as const, icon: '💰', color: '#861A1E' },
];

export async function GET() {
  try {
    const cookieStore = await cookies();
    const userId = cookieStore.get('meow_session')?.value;
    if (!userId) {
      return NextResponse.json({ error: 'กรุณาเข้าสู่ระบบก่อน' }, { status: 401 });
    }

    const [transactions, categories] = await Promise.all([
      prisma.transaction.findMany({
        where: { userId },
        include: { category: true },
        orderBy: { date: 'desc' },
      }),
      prisma.category.findMany({
        where: { userId },
        orderBy: { name: 'asc' },
      }),
    ]);

    const existingNames = new Set(categories.map((c) => `${c.type}:${c.name}`));
    const mergedCategories = [
      ...categories,
      ...DEFAULT_CATEGORIES.filter((c) => !existingNames.has(`${c.type}:${c.name}`)),
    ];

    return NextResponse.json({
      categories: mergedCategories,
      transactions: transactions.map((t) => ({
        id: t.id,
        title: t.title,
        amount: Number(t.amount),
        type: t.type,
        note: t.note,
        date: t.date,
        categoryId: t.categoryId,
        categoryName: t.category.name,
        icon: t.category.icon || (t.type === 'INCOME' ? '💼' : '🍜'),
      })),
    });
  } catch (err) {
    console.error('GET /api/transactions error:', err);
    return NextResponse.json({ error: 'โหลดรายการไม่สำเร็จ' }, { status: 500 });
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
    const parsed = createTxSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'ข้อมูลไม่ถูกต้อง' },
        { status: 400 }
      );
    }

    const { title, amount, type, categoryId, note, date } = parsed.data;

    let resolvedCategoryId = categoryId;

    if (resolvedCategoryId.startsWith('default-')) {
      const preset = DEFAULT_CATEGORIES.find((c) => c.id === resolvedCategoryId);
      const targetType = preset?.type ?? type;
      const targetName = preset?.name ?? (type === 'INCOME' ? 'รายรับอื่นๆ' : 'อาหาร');

      const existingCat = await prisma.category.findFirst({
        where: { userId, name: targetName, type: targetType },
      });

      if (existingCat) {
        resolvedCategoryId = existingCat.id;
      } else {
        const createdCat = await prisma.category.create({
          data: {
            userId,
            name: targetName,
            type: targetType,
            icon: preset?.icon ?? (type === 'INCOME' ? '💰' : '🍜'),
            color: preset?.color ?? (type === 'INCOME' ? '#55602B' : '#B4272B'),
          },
        });
        resolvedCategoryId = createdCat.id;
      }
    }

    const category = await prisma.category.findFirst({
      where: { id: resolvedCategoryId, userId },
    });
    if (!category) {
      return NextResponse.json({ error: 'ไม่พบหมวดหมู่ที่เลือก' }, { status: 404 });
    }

    const txDate = date ? new Date(`${date}T00:00:00`) : new Date();
    if (Number.isNaN(txDate.getTime())) {
      return NextResponse.json({ error: 'รูปแบบวันที่ไม่ถูกต้อง' }, { status: 400 });
    }

    const created = await prisma.transaction.create({
      data: {
        title,
        amount: amount.toFixed(2),
        type,
        note: note || null,
        date: txDate,
        userId,
        categoryId: resolvedCategoryId,
      },
      include: { category: true },
    });

    return NextResponse.json(
      {
        message: 'บันทึกรายการสำเร็จ',
        transaction: {
          id: created.id,
          title: created.title,
          amount: Number(created.amount),
          type: created.type,
          note: created.note,
          date: created.date,
          categoryId: created.categoryId,
          categoryName: created.category.name,
          icon: created.category.icon || (created.type === 'INCOME' ? '💼' : '🍜'),
        },
      },
      { status: 201 }
    );
  } catch (err) {
    console.error('POST /api/transactions error:', err);
    return NextResponse.json({ error: 'บันทึกรายการไม่สำเร็จ' }, { status: 500 });
  }
}
