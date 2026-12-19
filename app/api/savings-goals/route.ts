import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';


const createGoalSchema = z.object({
  name: z.string().trim().min(1, 'กรุณากรอกชื่อเป้าหมาย').max(80),
  targetAmount: z.coerce.number().positive('ยอดเป้าหมายต้องมากกว่า 0').max(100000000),
  deadline: z.string().optional().nullable(),
});

export async function GET() {
  try {
    const cookieStore = await cookies();
    const userId = cookieStore.get('meow_session')?.value;
    if (!userId) {
      return NextResponse.json({ error: 'กรุณาเข้าสู่ระบบก่อน' }, { status: 401 });
    }

    const goals = await prisma.savingsGoal.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json({
      goals: goals.map((g) => ({
        id: g.id,
        name: g.name,
        targetAmount: Number(g.targetAmount),
        currentAmount: Number(g.currentAmount),
        deadline: g.deadline,
        isCompleted: g.isCompleted,
      })),
    });
  } catch (err) {
    console.error('GET /api/savings-goals error:', err);
    return NextResponse.json({ error: 'โหลดเป้าหมายไม่สำเร็จ' }, { status: 500 });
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
    const parsed = createGoalSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'ข้อมูลไม่ถูกต้อง' },
        { status: 400 }
      );
    }

    const { name, targetAmount, deadline } = parsed.data;
    const deadlineDate = deadline ? new Date(`${deadline}T00:00:00`) : null;
    if (deadlineDate && Number.isNaN(deadlineDate.getTime())) {
      return NextResponse.json({ error: 'รูปแบบวันที่ไม่ถูกต้อง' }, { status: 400 });
    }

    const created = await prisma.savingsGoal.create({
      data: {
        name,
        targetAmount: targetAmount.toFixed(2),
        currentAmount: '0.00',
        deadline: deadlineDate,
        isCompleted: false,
        userId,
      },
    });

    return NextResponse.json(
      {
        message: 'สร้างเป้าหมายสำเร็จ',
        goal: {
          id: created.id,
          name: created.name,
          targetAmount: Number(created.targetAmount),
          currentAmount: Number(created.currentAmount),
          deadline: created.deadline,
          isCompleted: created.isCompleted,
        },
      },
      { status: 201 }
    );
  } catch (err) {
    console.error('POST /api/savings-goals error:', err);
    return NextResponse.json({ error: 'สร้างเป้าหมายไม่สำเร็จ' }, { status: 500 });
  }
}
