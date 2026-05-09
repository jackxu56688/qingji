import { Router, Request, Response } from 'express';
import type { Router as RouterType } from 'express';
import { ZodError } from 'zod';
import { BudgetService } from './budget.service.js';
import { createBudgetSchema, updateBudgetSchema } from './budget.dto.js';
import { success, error, ErrorCode } from '../../utils/response.js';
import { authMiddleware } from '../../middleware/auth.js';

const router: RouterType = Router();
const budgetService = new BudgetService();

router.use(authMiddleware);

router.get('/', async (req: Request, res: Response) => {
  try {
    const month = (req.query.month as string) || new Date().toISOString().slice(0, 7);
    const result = await budgetService.list(req.user!.userId, month);
    success(res, result);
  } catch (err) {
    if (err instanceof Error) {
      error(res, 30001, err.message);
    }
  }
});

router.post('/', async (req: Request, res: Response) => {
  try {
    const input = createBudgetSchema.parse(req.body);
    const result = await budgetService.create(req.user!.userId, input);
    success(res, result, '创建成功');
  } catch (err) {
    if (err instanceof ZodError) {
      error(res, ErrorCode.PARAM_ERROR, err.errors[0].message);
    } else if (err instanceof Error) {
      error(res, 30001, err.message);
    }
  }
});

router.put('/:id', async (req: Request, res: Response) => {
  try {
    const input = updateBudgetSchema.parse(req.body);
    const result = await budgetService.update(req.user!.userId, req.params.id as string, input);
    success(res, result, '更新成功');
  } catch (err) {
    if (err instanceof ZodError) {
      error(res, ErrorCode.PARAM_ERROR, err.errors[0].message);
    } else if (err instanceof Error) {
      error(res, 30001, err.message);
    }
  }
});

router.delete('/:id', async (req: Request, res: Response) => {
  try {
    const result = await budgetService.delete(req.user!.userId, req.params.id as string);
    success(res, result, '删除成功');
  } catch (err) {
    if (err instanceof Error) {
      error(res, 30001, err.message);
    }
  }
});

export default router;
