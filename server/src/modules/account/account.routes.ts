import { Router, Request, Response } from 'express';
import type { Router as RouterType } from 'express';
import { ZodError } from 'zod';
import { AccountService } from './account.service.js';
import { createAccountSchema, updateAccountSchema } from './account.dto.js';
import { success, error, ErrorCode } from '../../utils/response.js';
import { authMiddleware } from '../../middleware/auth.js';

const router: RouterType = Router();
const accountService = new AccountService();

router.use(authMiddleware);

router.get('/', async (req: Request, res: Response) => {
  try {
    const result = await accountService.list(req.user!.userId);
    success(res, result);
  } catch (err) {
    if (err instanceof Error) {
      error(res, 20003, err.message);
    }
  }
});

router.get('/summary', async (req: Request, res: Response) => {
  try {
    const result = await accountService.getSummary(req.user!.userId);
    success(res, result);
  } catch (err) {
    if (err instanceof Error) {
      error(res, 20003, err.message);
    }
  }
});

router.post('/', async (req: Request, res: Response) => {
  try {
    const input = createAccountSchema.parse(req.body);
    const result = await accountService.create(req.user!.userId, input);
    success(res, result, '创建成功');
  } catch (err) {
    if (err instanceof ZodError) {
      error(res, ErrorCode.PARAM_ERROR, err.errors[0].message);
    } else if (err instanceof Error) {
      error(res, 20003, err.message);
    }
  }
});

router.put('/:id', async (req: Request, res: Response) => {
  try {
    const input = updateAccountSchema.parse(req.body);
    const result = await accountService.update(req.user!.userId, req.params.id as string, input);
    success(res, result, '更新成功');
  } catch (err) {
    if (err instanceof ZodError) {
      error(res, ErrorCode.PARAM_ERROR, err.errors[0].message);
    } else if (err instanceof Error) {
      error(res, 20003, err.message);
    }
  }
});

router.delete('/:id', async (req: Request, res: Response) => {
  try {
    const result = await accountService.delete(req.user!.userId, req.params.id as string);
    success(res, result, '删除成功');
  } catch (err) {
    if (err instanceof Error) {
      error(res, 20003, err.message);
    }
  }
});

export default router;
