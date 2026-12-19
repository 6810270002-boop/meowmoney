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

    return NextResponse.json({
      categories,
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

    // ตรวจว่าหมวดหมู่เป็นของ userId คนนี้จริง (Authorization)
    const category = await prisma.category.findFirst({
      where: { id: categoryId, userId },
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
        categoryId,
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
