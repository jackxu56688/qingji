import { PrismaClient } from '@prisma/client';
import { CreateTagInput } from './tag.dto.js';

const prisma = new PrismaClient();

export class TagService {
  async list(userId: string) {
    return prisma.tag.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async create(userId: string, input: CreateTagInput) {
    const existing = await prisma.tag.findFirst({
      where: { userId, name: input.name },
    });
    if (existing) throw new Error('同名标签已存在');

    return prisma.tag.create({
      data: {
        userId,
        name: input.name,
        color: input.color || '#4A90D9',
      },
    });
  }

  async delete(userId: string, id: string) {
    const tag = await prisma.tag.findFirst({ where: { id, userId } });
    if (!tag) throw new Error('标签不存在');

    await prisma.tag.delete({ where: { id } });
    return { message: '删除成功' };
  }
}
