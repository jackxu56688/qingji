import { Router, Request, Response } from 'express';
import type { Router as RouterType } from 'express';
import { ZodError } from 'zod';
import { TagService } from './tag.service.js';
import { createTagSchema } from './tag.dto.js';
import { success, error, ErrorCode } from '../../utils/response.js';
import { authMiddleware } from '../../middleware/auth.js';

const router: RouterType = Router();
const tagService = new TagService();

router.use(authMiddleware);

router.get('/', async (req: Request, res: Response) => {
  try {
    const result = await tagService.list(req.user!.userId);
    success(res, result);
  } catch (err) {
    if (err instanceof Error) {
      error(res, 99999, err.message, 500);
    }
  }
});

router.post('/', async (req: Request, res: Response) => {
  try {
    const input = createTagSchema.parse(req.body);
    const result = await tagService.create(req.user!.userId, input);
    success(res, result, '创建成功');
  } catch (err) {
    if (err instanceof ZodError) {
      error(res, ErrorCode.PARAM_ERROR, err.errors[0].message);
    } else if (err instanceof Error) {
      error(res, 99999, err.message);
    }
  }
});

router.delete('/:id', async (req: Request, res: Response) => {
  try {
    const result = await tagService.delete(req.user!.userId, req.params.id as string);
    success(res, result, '删除成功');
  } catch (err) {
    if (err instanceof Error) {
      error(res, 99999, err.message);
    }
  }
});

export default router;
