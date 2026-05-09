import { PrismaClient } from '@prisma/client';
import { CreateAccountInput, UpdateAccountInput } from './account.dto.js';

const prisma = new PrismaClient();

export class AccountService {
  async list(userId: string) {
    const accounts = await prisma.account.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });

    return accounts.map((a) => ({
      id: a.id,
      name: a.name,
      type: a.type,
      balance: Number(a.balance),
      icon: a.icon,
      isDefault: a.isDefault,
    }));
  }

  async create(userId: string, input: CreateAccountInput) {
    return prisma.account.create({
      data: {
        userId,
        name: input.name,
        type: input.type,
        balance: input.balance,
        icon: input.icon || 'cash',
      },
    });
  }

  async update(userId: string, id: string, input: UpdateAccountInput) {
    const account = await prisma.account.findFirst({ where: { id, userId } });
    if (!account) throw new Error('账户不存在');

    return prisma.account.update({
      where: { id },
      data: input,
    });
  }

  async delete(userId: string, id: string) {
    const account = await prisma.account.findFirst({ where: { id, userId } });
    if (!account) throw new Error('账户不存在');

    if (Number(account.balance) !== 0) {
      throw new Error('账户余额不为零，无法删除');
    }

    await prisma.account.delete({ where: { id } });
    return { message: '删除成功' };
  }

  async getSummary(userId: string) {
    const accounts = await prisma.account.findMany({
      where: { userId },
      select: { type: true, balance: true },
    });

    const summary = {
      totalAssets: 0,
      totalLiabilities: 0,
      netAssets: 0,
      byType: {} as Record<string, number>,
    };

    for (const a of accounts) {
      const balance = Number(a.balance);
      if (a.type === 'CREDIT_CARD') {
        summary.totalLiabilities += balance;
      } else {
        summary.totalAssets += balance;
      }
      summary.byType[a.type] = (summary.byType[a.type] || 0) + balance;
    }

    summary.netAssets = summary.totalAssets - summary.totalLiabilities;
    return summary;
  }
}
