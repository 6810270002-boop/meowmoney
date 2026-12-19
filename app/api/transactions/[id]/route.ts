import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';


const updateTxSchema = z.object({
  title: z.string().trim().min(1).max(80).optional(),
  amount: z.coerce.number().positive().max(100000000).optional(),
  type: z.enum(['INCOME', 'EXPENSE']).optional(),
  categoryId: z.string().trim().min(1).optional(),
  note: z.string().trim().max(200).optional().nullable(),
  date: z.string().optional(),
});

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const cookieStore = await cookies();
    const userId = cookieStore.get('meow_session')?.value;
    if (!userId) {
      return NextResponse.json({ error: 'กรุณาเข้าสู่ระบบก่อน' }, { status: 401 });
    }

    const { id } = await context.params;
    const existing = await prisma.transaction.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: 'ไม่พบรายการนี้' }, { status: 404 });
    }
    if (existing.userId !== userId) {
      return NextResponse.json({ error: 'ไม่มีสิทธิ์แก้ไขรายการของผู้อื่น' }, { status: 403 });
    }

    const body = await req.json();
    const parsed = updateTxSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'ข้อมูลไม่ถูกต้อง' },
        { status: 400 }
      );
    }

    const data: Record<string, unknown> = {};
    if (parsed.data.title !== undefined) data.title = parsed.data.title;
    if (parsed.data.amount !== undefined) data.amount = parsed.data.amount.toFixed(2);
    if (parsed.data.type !== undefined) data.type = parsed.data.type;
    if (parsed.data.note !== undefined) data.note = parsed.data.note;
    if (parsed.data.date !== undefined) {
      const d = new Date(`${parsed.data.date}T00:00:00`);
      if (Number.isNaN(d.getTime())) {
        return NextResponse.json({ error: 'รูปแบบวันที่ไม่ถูกต้อง' }, { status: 400 });
      }
      data.date = d;
    }
    if (parsed.data.categoryId !== undefined) {
      const cat = await prisma.category.findFirst({
        where: { id: parsed.data.categoryId, userId },
      });
      if (!cat) {
        return NextResponse.json({ error: 'ไม่พบหมวดหมู่ที่เลือก' }, { status: 404 });
      }
      data.categoryId = parsed.data.categoryId;
    }

    const updated = await prisma.transaction.update({
      where: { id },
      data,
      include: { category: true },
    });

    return NextResponse.json({
      message: 'แก้ไขรายการสำเร็จ',
      transaction: {
        id: updated.id,
        title: updated.title,
        amount: Number(updated.amount),
        type: updated.type,
        note: updated.note,
        date: updated.date,
        categoryId: updated.categoryId,
        categoryName: updated.category.name,
        icon: updated.category.icon || (updated.type === 'INCOME' ? '💼' : '🍜'),
      },
    });
  } catch (err) {
    console.error('PATCH /api/transactions/[id] error:', err);
    return NextResponse.json({ error: 'แก้ไขรายการไม่สำเร็จ' }, { status: 500 });
  }
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const cookieStore = await cookies();
    const userId = cookieStore.get('meow_session')?.value;
    if (!userId) {
      return NextResponse.json({ error: 'กรุณาเข้าสู่ระบบก่อน' }, { status: 401 });
    }

    const { id } = await context.params;
    const existing = await prisma.transaction.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: 'ไม่พบรายการนี้' }, { status: 404 });
    }
    if (existing.userId !== userId) {
      return NextResponse.json({ error: 'ไม่มีสิทธิ์ลบรายการของผู้อื่น' }, { status: 403 });
    }

    await prisma.transaction.delete({ where: { id } });
    return NextResponse.json({ message: 'ลบรายการสำเร็จ' });
  } catch (err) {
    console.error('DELETE /api/transactions/[id] error:', err);
    return NextResponse.json({ error: 'ลบรายการไม่สำเร็จ' }, { status: 500 });
  }
}
