import { PrismaClient } from '@prisma/client';
import { CreateBudgetInput, UpdateBudgetInput } from './budget.dto.js';

const prisma = new PrismaClient();

export class BudgetService {
  async list(userId: string, month: string) {
    const budgets = await prisma.budget.findMany({
      where: { userId, month },
      include: { category: { select: { name: true, icon: true, color: true } } },
    });

    // 计算每个预算的已用金额
    const result = [];
    for (const b of budgets) {
      const startDate = new Date(`${month}-01`);
      const endDate = new Date(startDate);
      endDate.setMonth(endDate.getMonth() + 1);

      const spent = await prisma.transaction.aggregate({
        where: {
          userId,
          ...(b.categoryId ? { categoryId: b.categoryId } : {}),
          type: 'EXPENSE',
          isDeleted: false,
          date: { gte: startDate, lt: endDate },
        },
        _sum: { amount: true },
      });

      const spentAmount = Number(spent._sum.amount || 0);
      const budgetAmount = Number(b.amount);

      result.push({
        id: b.id,
        categoryId: b.categoryId,
        category: b.category,
        amount: budgetAmount,
        spent: spentAmount,
        remaining: budgetAmount - spentAmount,
        percentage: budgetAmount > 0 ? Math.round((spentAmount / budgetAmount) * 100) : 0,
      });
    }

    return result;
  }

  async create(userId: string, input: CreateBudgetInput) {
    const existing = await prisma.budget.findFirst({
      where: { userId, categoryId: input.categoryId, month: input.month },
    });
    if (existing) throw new Error('该分类在此月份已有预算');

    return prisma.budget.create({
      data: {
        userId,
        categoryId: input.categoryId,
        amount: input.amount,
        month: input.month,
      },
    });
  }

  async update(userId: string, id: string, input: UpdateBudgetInput) {
    const budget = await prisma.budget.findFirst({ where: { id, userId } });
    if (!budget) throw new Error('预算不存在');

    return prisma.budget.update({
      where: { id },
      data: input,
    });
  }

  async delete(userId: string, id: string) {
    const budget = await prisma.budget.findFirst({ where: { id, userId } });
    if (!budget) throw new Error('预算不存在');

    await prisma.budget.delete({ where: { id } });
    return { message: '删除成功' };
  }
}
