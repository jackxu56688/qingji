import { z } from 'zod';

export const createBudgetSchema = z.object({
  categoryId: z.string().uuid().optional(),
  amount: z.number().positive('预算金额必须大于0'),
  month: z.string().regex(/^\d{4}-\d{2}$/, '月份格式不正确'),
});

export const updateBudgetSchema = z.object({
  amount: z.number().positive('预算金额必须大于0').optional(),
});

export type CreateBudgetInput = z.infer<typeof createBudgetSchema>;
export type UpdateBudgetInput = z.infer<typeof updateBudgetSchema>;
