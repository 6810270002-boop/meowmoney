import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';


const contributeSchema = z.object({
  addAmount: z.coerce.number().positive('จำนวนเงินที่เติมต้องมากกว่า 0').max(100000000),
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
    const goal = await prisma.savingsGoal.findUnique({ where: { id } });
    if (!goal) {
      return NextResponse.json({ error: 'ไม่พบเป้าหมายนี้' }, { status: 404 });
    }
    if (goal.userId !== userId) {
      return NextResponse.json({ error: 'ไม่มีสิทธิ์แก้ไขเป้าหมายของผู้อื่น' }, { status: 403 });
    }

    const body = await req.json();
    const parsed = contributeSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'ข้อมูลไม่ถูกต้อง' },
        { status: 400 }
      );
    }

    const nextAmount = Number(goal.currentAmount) + parsed.data.addAmount;
    const target = Number(goal.targetAmount);
    const isCompleted = nextAmount >= target;

    const updated = await prisma.savingsGoal.update({
      where: { id },
      data: {
        currentAmount: nextAmount.toFixed(2),
        isCompleted,
      },
    });

    return NextResponse.json({
      message: isCompleted ? 'ยินดีด้วย! ออมถึงเป้าหมายแล้ว' : 'เติมเงินออมสำเร็จ',
      goal: {
        id: updated.id,
        name: updated.name,
        targetAmount: Number(updated.targetAmount),
        currentAmount: Number(updated.currentAmount),
        deadline: updated.deadline,
        isCompleted: updated.isCompleted,
      },
    });
  } catch (err) {
    console.error('PATCH /api/savings-goals/[id] error:', err);
    return NextResponse.json({ error: 'เติมเงินออมไม่สำเร็จ' }, { status: 500 });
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
    const goal = await prisma.savingsGoal.findUnique({ where: { id } });
    if (!goal) {
      return NextResponse.json({ error: 'ไม่พบเป้าหมายนี้' }, { status: 404 });
    }
    if (goal.userId !== userId) {
      return NextResponse.json({ error: 'ไม่มีสิทธิ์ลบเป้าหมายของผู้อื่น' }, { status: 403 });
    }

    await prisma.savingsGoal.delete({ where: { id } });
    return NextResponse.json({ message: 'ลบเป้าหมายสำเร็จ' });
  } catch (err) {
    console.error('DELETE /api/savings-goals/[id] error:', err);
    return NextResponse.json({ error: 'ลบเป้าหมายไม่สำเร็จ' }, { status: 500 });
  }
}
