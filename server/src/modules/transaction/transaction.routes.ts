import { Router, Request, Response } from 'express';
import type { Router as RouterType } from 'express';
import { ZodError } from 'zod';
import { TransactionService } from './transaction.service.js';
import { createTransactionSchema, updateTransactionSchema, listTransactionsSchema } from './transaction.dto.js';
import { success, error, ErrorCode } from '../../utils/response.js';
import { authMiddleware } from '../../middleware/auth.js';

const router: RouterType = Router();
const transactionService = new TransactionService();

// 所有路由都需要登录
router.use(authMiddleware);

// 创建账单
router.post('/', async (req: Request, res: Response) => {
  try {
    const input = createTransactionSchema.parse(req.body);
    const result = await transactionService.create(req.user!.userId, input);
    success(res, result, '记账成功');
  } catch (err) {
    if (err instanceof ZodError) {
      error(res, ErrorCode.PARAM_ERROR, err.errors[0].message);
    } else if (err instanceof Error) {
      error(res, 20001, err.message);
    }
  }
});

// 获取账单列表
router.get('/', async (req: Request, res: Response) => {
  try {
    const query = listTransactionsSchema.parse(req.query);
    const result = await transactionService.list(req.user!.userId, query);
    success(res, result);
  } catch (err) {
    if (err instanceof ZodError) {
      error(res, ErrorCode.PARAM_ERROR, err.errors[0].message);
    }
  }
});

// 获取最近账单
router.get('/recent', async (req: Request, res: Response) => {
  try {
    const limit = parseInt(req.query.limit as string) || 10;
    const result = await transactionService.getRecent(req.user!.userId, limit);
    success(res, result);
  } catch (err) {
    if (err instanceof Error) {
      error(res, 20001, err.message);
    }
  }
});

// 获取账单详情
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const result = await transactionService.getById(req.user!.userId, req.params.id as string);
    success(res, result);
  } catch (err) {
    if (err instanceof Error) {
      error(res, 20001, err.message);
    }
  }
});

// 更新账单
router.put('/:id', async (req: Request, res: Response) => {
  try {
    const input = updateTransactionSchema.parse(req.body);
    const result = await transactionService.update(req.user!.userId, req.params.id as string, input);
    success(res, result, '更新成功');
  } catch (err) {
    if (err instanceof ZodError) {
      error(res, ErrorCode.PARAM_ERROR, err.errors[0].message);
    } else if (err instanceof Error) {
      error(res, 20001, err.message);
    }
  }
});

// 删除账单（软删除）
router.delete('/:id', async (req: Request, res: Response) => {
  try {
    const result = await transactionService.delete(req.user!.userId, req.params.id as string);
    success(res, result, '删除成功');
  } catch (err) {
    if (err instanceof Error) {
      error(res, 20001, err.message);
    }
  }
});

export default router;
