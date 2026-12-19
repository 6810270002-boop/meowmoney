import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { prisma } from '@/lib/prisma';

export async function GET() {
  const cookieStore = await cookies();
  const userId = cookieStore.get('meow_session')?.value;

  if (!userId) {
    return NextResponse.json({ error: 'กรุณาเข้าสู่ระบบก่อน' }, { status: 401 });
  }

  try {

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, name: true, email: true, catMood: true },
    });

    if (!user) {
      return NextResponse.json({ error: 'ไม่พบข้อมูลผู้ใช้' }, { status: 401 });
    }

    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    const [transactions, budgets, savingsGoals, monthTx] = await Promise.all([
      prisma.transaction.findMany({
        where: { userId },
        include: { category: true },
        orderBy: { date: 'desc' },
        take: 10,
      }),
      prisma.budget.findMany({
        where: {
          userId,
          month: now.getMonth() + 1,
          year: now.getFullYear(),
        },
        include: { category: true },
      }),
      prisma.savingsGoal.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' },
      }),
      prisma.transaction.findMany({
        where: { userId, date: { gte: startOfMonth } },
      }),
    ]);

    let totalIncome = 0;
    let totalExpense = 0;
    const spentByCategory: Record<string, number> = {};

    for (const tx of monthTx) {
      const amount = Number(tx.amount);
      if (tx.type === 'INCOME') {
        totalIncome += amount;
      } else {
        totalExpense += amount;
        spentByCategory[tx.categoryId] = (spentByCategory[tx.categoryId] || 0) + amount;
      }
    }

    const balance = totalIncome - totalExpense;
    const totalBudget = budgets.reduce((sum, b) => sum + Number(b.limit), 0);
    const budgetRatio = totalBudget > 0 ? totalExpense / totalBudget : 0;

    const hasCompletedGoal = savingsGoals.some(
      (g) => g.isCompleted || (Number(g.targetAmount) > 0 && Number(g.currentAmount) >= Number(g.targetAmount))
    );

    let mood: 'interested' | 'sad' | 'angry' | 'happy' = 'interested';
    if (totalBudget > 0 && budgetRatio > 1) {
      mood = 'angry';
    } else if (totalBudget > 0 && budgetRatio >= 0.8) {
      mood = 'sad';
    } else if (hasCompletedGoal) {
      mood = 'happy';
    }

    return NextResponse.json({
      user: {
        id: user.id,
        name: user.name || user.email,
        email: user.email,
      },
      summary: {
        totalIncome,
        totalExpense,
        balance,
        totalBudget,
        budgetPercent: totalBudget > 0 ? Math.round(budgetRatio * 100) : 0,
      },
      mood,
      budgets: budgets.map((b) => ({
        id: b.id,
        categoryName: b.category.name,
        icon: b.category.icon || '💰',
        budgetAmount: Number(b.limit),
        spentAmount: spentByCategory[b.categoryId] || 0,
      })),
      savingsGoals: savingsGoals.map((g) => ({
        id: g.id,
        title: g.name,
        currentAmount: Number(g.currentAmount),
        targetAmount: Number(g.targetAmount),
        isCompleted: g.isCompleted,
      })),
      recentTransactions: transactions.map((t) => ({
        id: t.id,
        type: t.type,
        amount: Number(t.amount),
        description: t.title || t.note || t.category.name,
        categoryName: t.category.name,
        icon: t.category.icon || '💸',
        date: t.date,
      })),
    });
  } catch (err) {
    console.error('Dashboard error:', err);
    return NextResponse.json({ error: 'เกิดข้อผิดพลาดฝั่งเซิร์ฟเวอร์' }, { status: 500 });
  }
}
