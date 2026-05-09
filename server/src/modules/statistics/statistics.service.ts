import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export class StatisticsService {
  // 月度概览
  async monthlyOverview(userId: string, month: string) {
    const startDate = new Date(`${month}-01`);
    const endDate = new Date(startDate);
    endDate.setMonth(endDate.getMonth() + 1);

    const transactions = await prisma.transaction.findMany({
      where: {
        userId,
        isDeleted: false,
        date: { gte: startDate, lt: endDate },
      },
      select: {
        type: true,
        amount: true,
        categoryId: true,
        category: { select: { name: true, icon: true, color: true } },
      },
    });

    let totalIncome = 0;
    let totalExpense = 0;
    const expenseByCategory: Record<string, { name: string; icon: string; color: string; amount: number }> = {};
    const incomeByCategory: Record<string, { name: string; icon: string; color: string; amount: number }> = {};

    for (const t of transactions) {
      const amount = Number(t.amount);
      if (t.type === 'INCOME') {
        totalIncome += amount;
        if (!incomeByCategory[t.categoryId]) {
          incomeByCategory[t.categoryId] = { name: t.category.name, icon: t.category.icon, color: t.category.color, amount: 0 };
        }
        incomeByCategory[t.categoryId].amount += amount;
      } else {
        totalExpense += amount;
        if (!expenseByCategory[t.categoryId]) {
          expenseByCategory[t.categoryId] = { name: t.category.name, icon: t.category.icon, color: t.category.color, amount: 0 };
        }
        expenseByCategory[t.categoryId].amount += amount;
      }
    }

    return {
      month,
      totalIncome,
      totalExpense,
      balance: totalIncome - totalExpense,
      transactionCount: transactions.length,
      expenseByCategory: Object.values(expenseByCategory).sort((a, b) => b.amount - a.amount),
      incomeByCategory: Object.values(incomeByCategory).sort((a, b) => b.amount - a.amount),
    };
  }

  // 每日统计（月度趋势）
  async dailyTrend(userId: string, month: string) {
    const startDate = new Date(`${month}-01`);
    const endDate = new Date(startDate);
    endDate.setMonth(endDate.getMonth() + 1);

    const transactions = await prisma.transaction.findMany({
      where: {
        userId,
        isDeleted: false,
        date: { gte: startDate, lt: endDate },
      },
      select: { type: true, amount: true, date: true },
      orderBy: { date: 'asc' },
    });

    const dailyMap: Record<string, { income: number; expense: number }> = {};

    for (const t of transactions) {
      const day = t.date.toISOString().split('T')[0];
      if (!dailyMap[day]) dailyMap[day] = { income: 0, expense: 0 };
      if (t.type === 'INCOME') {
        dailyMap[day].income += Number(t.amount);
      } else {
        dailyMap[day].expense += Number(t.amount);
      }
    }

    return Object.entries(dailyMap).map(([date, data]) => ({
      date,
      ...data,
    }));
  }

  // 年度概览
  async yearlyOverview(userId: string, year: string) {
    const startDate = new Date(`${year}-01-01`);
    const endDate = new Date(`${year}-12-31`);
    endDate.setDate(endDate.getDate() + 1);

    const transactions = await prisma.transaction.findMany({
      where: {
        userId,
        isDeleted: false,
        date: { gte: startDate, lt: endDate },
      },
      select: { type: true, amount: true, date: true },
    });

    const monthlyMap: Record<string, { income: number; expense: number }> = {};

    for (const t of transactions) {
      const month = t.date.toISOString().slice(0, 7);
      if (!monthlyMap[month]) monthlyMap[month] = { income: 0, expense: 0 };
      if (t.type === 'INCOME') {
        monthlyMap[month].income += Number(t.amount);
      } else {
        monthlyMap[month].expense += Number(t.amount);
      }
    }

    let totalIncome = 0;
    let totalExpense = 0;

    const monthly = Object.entries(monthlyMap)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([month, data]) => {
        totalIncome += data.income;
        totalExpense += data.expense;
        return { month, ...data };
      });

    return {
      year,
      totalIncome,
      totalExpense,
      balance: totalIncome - totalExpense,
      monthly,
    };
  }
}
