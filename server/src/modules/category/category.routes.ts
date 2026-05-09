import { Router, Request, Response } from 'express';
import type { Router as RouterType } from 'express';
import { ZodError } from 'zod';
import { CategoryService } from './category.service.js';
import { createCategorySchema, updateCategorySchema } from './category.dto.js';
import { success, error, ErrorCode } from '../../utils/response.js';
import { authMiddleware } from '../../middleware/auth.js';

const router: RouterType = Router();
const categoryService = new CategoryService();

router.use(authMiddleware);

router.get('/', async (req: Request, res: Response) => {
  try {
    const type = req.query.type as string | undefined;
    const result = await categoryService.list(req.user!.userId, type);
    success(res, result);
  } catch (err) {
    if (err instanceof Error) {
      error(res, 20002, err.message);
    }
  }
});

router.post('/', async (req: Request, res: Response) => {
  try {
    const input = createCategorySchema.parse(req.body);
    const result = await categoryService.create(req.user!.userId, input);
    success(res, result, '创建成功');
  } catch (err) {
    if (err instanceof ZodError) {
      error(res, ErrorCode.PARAM_ERROR, err.errors[0].message);
    } else if (err instanceof Error) {
      error(res, 20002, err.message);
    }
  }
});

router.put('/:id', async (req: Request, res: Response) => {
  try {
    const input = updateCategorySchema.parse(req.body);
    const result = await categoryService.update(req.user!.userId, req.params.id as string, input);
    success(res, result, '更新成功');
  } catch (err) {
    if (err instanceof ZodError) {
      error(res, ErrorCode.PARAM_ERROR, err.errors[0].message);
    } else if (err instanceof Error) {
      error(res, 20002, err.message);
    }
  }
});

router.delete('/:id', async (req: Request, res: Response) => {
  try {
    const result = await categoryService.delete(req.user!.userId, req.params.id as string);
    success(res, result, '删除成功');
  } catch (err) {
    if (err instanceof Error) {
      error(res, 20002, err.message);
    }
  }
});

export default router;
