import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// 支出分类预设
const expenseCategories = [
  { name: '餐饮', icon: 'food', color: '#FF6B6B', sortOrder: 1 },
  { name: '交通', icon: 'car', color: '#4ECDC4', sortOrder: 2 },
  { name: '购物', icon: 'shopping', color: '#45B7D1', sortOrder: 3 },
  { name: '娱乐', icon: 'game', color: '#96CEB4', sortOrder: 4 },
  { name: '居住', icon: 'home', color: '#FFEAA7', sortOrder: 5 },
  { name: '医疗', icon: 'medical', color: '#DDA0DD', sortOrder: 6 },
  { name: '教育', icon: 'book', color: '#98D8C8', sortOrder: 7 },
  { name: '通讯', icon: 'phone', color: '#F7DC6F', sortOrder: 8 },
  { name: '服饰', icon: 'shirt', color: '#BB8FCE', sortOrder: 9 },
  { name: '其他', icon: 'other', color: '#AEB6BF', sortOrder: 10 },
];

// 收入分类预设
const incomeCategories = [
  { name: '工资', icon: 'salary', color: '#2ECC71', sortOrder: 1 },
  { name: '兼职', icon: 'parttime', color: '#27AE60', sortOrder: 2 },
  { name: '理财', icon: 'invest', color: '#1ABC9C', sortOrder: 3 },
  { name: '红包', icon: 'gift', color: '#E74C3C', sortOrder: 4 },
  { name: '其他', icon: 'other', color: '#AEB6BF', sortOrder: 5 },
];

async function main() {
  console.log('🌱 开始初始化系统预设分类...');

  // 创建支出分类
  for (const cat of expenseCategories) {
    await prisma.category.upsert({
      where: { id: `sys-expense-${cat.name}` },
      update: {},
      create: {
        id: `sys-expense-${cat.name}`,
        name: cat.name,
        type: 'EXPENSE',
        icon: cat.icon,
        color: cat.color,
        sortOrder: cat.sortOrder,
        isSystem: true,
      },
    });
  }

  // 创建收入分类
  for (const cat of incomeCategories) {
    await prisma.category.upsert({
      where: { id: `sys-income-${cat.name}` },
      update: {},
      create: {
        id: `sys-income-${cat.name}`,
        name: cat.name,
        type: 'INCOME',
        icon: cat.icon,
        color: cat.color,
        sortOrder: cat.sortOrder,
        isSystem: true,
      },
    });
  }

  console.log('✅ 系统预设分类初始化完成');
}

main()
  .catch((e) => {
    console.error('❌ 种子数据初始化失败:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
