import { PrismaClient, Prisma } from '@prisma/client';
import { CreateTransactionInput, UpdateTransactionInput, ListTransactionsQuery } from './transaction.dto.js';

const prisma = new PrismaClient();

export class TransactionService {
  async create(userId: string, input: CreateTransactionInput) {
    const { tagIds, ...data } = input;

    return prisma.$transaction(async (tx) => {
      // 创建账单
      const transaction = await tx.transaction.create({
        data: {
          userId,
          type: data.type,
          amount: data.amount,
          categoryId: data.categoryId,
          accountId: data.accountId,
          note: data.note,
          date: new Date(data.date),
          tags: tagIds ? {
            create: tagIds.map((tagId) => ({ tagId })),
          } : undefined,
        },
        include: {
          category: true,
          account: true,
          tags: { include: { tag: true } },
        },
      });

      // 更新账户余额
      const balanceChange = data.type === 'INCOME'
        ? { increment: data.amount }
        : { decrement: data.amount };

      await tx.account.update({
        where: { id: data.accountId },
        data: { balance: balanceChange },
      });

      return this.formatTransaction(transaction);
    });
  }

  async list(userId: string, query: ListTransactionsQuery) {
    const { page, pageSize, type, categoryId, accountId, startDate, endDate, keyword } = query;
    const skip = (page - 1) * pageSize;

    const where: Prisma.TransactionWhereInput = {
      userId,
      isDeleted: false,
      ...(type && { type }),
      ...(categoryId && { categoryId }),
      ...(accountId && { accountId }),
      ...(startDate && { date: { gte: new Date(startDate) } }),
      ...(endDate && { date: { lte: new Date(endDate) } }),
      ...(keyword && { note: { contains: keyword, mode: 'insensitive' } }),
    };

    const [total, transactions] = await Promise.all([
      prisma.transaction.count({ where }),
      prisma.transaction.findMany({
        where,
        skip,
        take: pageSize,
        orderBy: { date: 'desc' },
        include: {
          category: true,
          account: true,
          tags: { include: { tag: true } },
        },
      }),
    ]);

    return {
      list: transactions.map((t) => this.formatTransaction(t)),
      total,
      page,
      pageSize,
      totalPages: Math.ceil(total / pageSize),
    };
  }

  async getById(userId: string, id: string) {
    const transaction = await prisma.transaction.findFirst({
      where: { id, userId, isDeleted: false },
      include: {
        category: true,
        account: true,
        tags: { include: { tag: true } },
      },
    });

    if (!transaction) throw new Error('账单不存在');
    return this.formatTransaction(transaction);
  }

  async update(userId: string, id: string, input: UpdateTransactionInput) {
    const existing = await prisma.transaction.findFirst({
      where: { id, userId, isDeleted: false },
    });
    if (!existing) throw new Error('账单不存在');

    const { tagIds, ...data } = input;

    return prisma.$transaction(async (tx) => {
      // 如果金额或类型变化，先回滚旧余额
      if (data.amount !== undefined || data.type !== undefined) {
        const oldType = data.type || existing.type;
        const oldAmount = data.amount || existing.amount;
        const rollback = oldType === 'INCOME'
          ? { decrement: existing.amount }
          : { increment: existing.amount };

        await tx.account.update({
          where: { id: existing.accountId },
          data: { balance: rollback },
        });

        // 应用新余额
        const newType = data.type || existing.type;
        const newAmount = data.amount || existing.amount;
        const apply = newType === 'INCOME'
          ? { increment: newAmount }
          : { decrement: newAmount };

        await tx.account.update({
          where: { id: data.accountId || existing.accountId },
          data: { balance: apply },
        });
      }

      // 更新标签关联
      if (tagIds !== undefined) {
        await tx.transactionTag.deleteMany({ where: { transactionId: id } });
        if (tagIds.length > 0) {
          await tx.transactionTag.createMany({
            data: tagIds.map((tagId) => ({ transactionId: id, tagId })),
          });
        }
      }

      const transaction = await tx.transaction.update({
        where: { id },
        data: {
          ...(data.type && { type: data.type }),
          ...(data.amount && { amount: data.amount }),
          ...(data.categoryId && { categoryId: data.categoryId }),
          ...(data.accountId && { accountId: data.accountId }),
          ...(data.note !== undefined && { note: data.note }),
          ...(data.date && { date: new Date(data.date) }),
        },
        include: {
          category: true,
          account: true,
          tags: { include: { tag: true } },
        },
      });

      return this.formatTransaction(transaction);
    });
  }

  async delete(userId: string, id: string) {
    const existing = await prisma.transaction.findFirst({
      where: { id, userId, isDeleted: false },
    });
    if (!existing) throw new Error('账单不存在');

    await prisma.$transaction(async (tx) => {
      // 回滚账户余额
      const rollback = existing.type === 'INCOME'
        ? { decrement: existing.amount }
        : { increment: existing.amount };

      await tx.account.update({
        where: { id: existing.accountId },
        data: { balance: rollback },
      });

      // 软删除
      await tx.transaction.update({
        where: { id },
        data: { isDeleted: true },
      });
    });

    return { message: '删除成功' };
  }

  async getRecent(userId: string, limit = 10) {
    const transactions = await prisma.transaction.findMany({
      where: { userId, isDeleted: false },
      take: limit,
      orderBy: { createdAt: 'desc' },
      include: {
        category: true,
        account: true,
      },
    });

    return transactions.map((t) => this.formatTransaction(t));
  }

  private formatTransaction(transaction: any) {
    return {
      id: transaction.id,
      type: transaction.type,
      amount: Number(transaction.amount),
      note: transaction.note,
      date: transaction.date.toISOString().split('T')[0],
      category: {
        id: transaction.category.id,
        name: transaction.category.name,
        icon: transaction.category.icon,
        color: transaction.category.color,
      },
      account: {
        id: transaction.account.id,
        name: transaction.account.name,
        type: transaction.account.type,
      },
      tags: transaction.tags?.map((tt: any) => ({
        id: tt.tag.id,
        name: tt.tag.name,
        color: tt.tag.color,
      })) || [],
      createdAt: transaction.createdAt,
      updatedAt: transaction.updatedAt,
    };
  }
}
