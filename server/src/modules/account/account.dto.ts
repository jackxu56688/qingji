import { z } from 'zod';

export const createAccountSchema = z.object({
  name: z.string().min(1).max(30),
  type: z.enum(['CASH', 'BANK_CARD', 'CREDIT_CARD', 'WECHAT', 'ALIPAY', 'OTHER']),
  balance: z.number().default(0),
  icon: z.string().max(50).optional(),
});

export const updateAccountSchema = z.object({
  name: z.string().min(1).max(30).optional(),
  icon: z.string().max(50).optional(),
  isDefault: z.boolean().optional(),
});

export type CreateAccountInput = z.infer<typeof createAccountSchema>;
export type UpdateAccountInput = z.infer<typeof updateAccountSchema>;
