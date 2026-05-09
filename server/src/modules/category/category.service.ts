import { PrismaClient } from '@prisma/client';
import { CreateCategoryInput, UpdateCategoryInput } from './category.dto.js';

const prisma = new PrismaClient();

export class CategoryService {
  async list(userId: string, type?: string) {
    const where: any = {
      OR: [
        { userId },           // 用户自定义分类
        { isSystem: true },   // 系统预设分类
      ],
      isArchived: false,
      ...(type && { type }),
    };

    const categories = await prisma.category.findMany({
      where,
      orderBy: [{ isSystem: 'desc' }, { sortOrder: 'asc' }],
    });

    return categories.map((c) => ({
      id: c.id,
      name: c.name,
      type: c.type,
      icon: c.icon,
      color: c.color,
      isSystem: c.isSystem,
    }));
  }

  async create(userId: string, input: CreateCategoryInput) {
    // 检查同名分类
    const existing = await prisma.category.findFirst({
      where: { userId, name: input.name, type: input.type },
    });
    if (existing) throw new Error('同名分类已存在');

    // 获取当前最大排序号
    const maxSort = await prisma.category.findFirst({
      where: { userId, type: input.type },
      orderBy: { sortOrder: 'desc' },
      select: { sortOrder: true },
    });

    return prisma.category.create({
      data: {
        userId,
        name: input.name,
        type: input.type,
        icon: input.icon || 'other',
        color: input.color || '#4A90D9',
        sortOrder: (maxSort?.sortOrder || 0) + 1,
      },
    });
  }

  async update(userId: string, id: string, input: UpdateCategoryInput) {
    const category = await prisma.category.findFirst({
      where: { id, userId },
    });
    if (!category) throw new Error('分类不存在');
    if (category.isSystem) throw new Error('系统预设分类不可修改');

    return prisma.category.update({
      where: { id },
      data: input,
    });
  }

  async delete(userId: string, id: string) {
    const category = await prisma.category.findFirst({
      where: { id, userId },
    });
    if (!category) throw new Error('分类不存在');
    if (category.isSystem) throw new Error('系统预设分类不可删除');

    // 检查是否有关联账单
    const transactionCount = await prisma.transaction.count({
      where: { categoryId: id, isDeleted: false },
    });
    if (transactionCount > 0) {
      throw new Error('该分类下有账单记录，无法删除，请先归档');
    }

    await prisma.category.delete({ where: { id } });
    return { message: '删除成功' };
  }
}
