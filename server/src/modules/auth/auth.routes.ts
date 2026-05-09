import { Router, Request, Response } from 'express';
import type { Router as RouterType } from 'express';
import { ZodError } from 'zod';
import { AuthService } from './auth.service.js';
import { registerSchema, loginSchema, changePasswordSchema } from './auth.dto.js';
import { success, error, ErrorCode } from '../../utils/response.js';
import { authMiddleware } from '../../middleware/auth.js';
import { verifyRefreshToken } from '../../utils/jwt.js';

const router: RouterType = Router();
const authService = new AuthService();

// 注册
router.post('/register', async (req: Request, res: Response) => {
  try {
    const input = registerSchema.parse(req.body);
    const result = await authService.register(input);
    success(res, result, '注册成功');
  } catch (err) {
    if (err instanceof ZodError) {
      error(res, ErrorCode.PARAM_ERROR, err.errors[0].message);
    } else if (err instanceof Error) {
      error(res, 10002, err.message);
    }
  }
});

// 登录
router.post('/login', async (req: Request, res: Response) => {
  try {
    const input = loginSchema.parse(req.body);
    const result = await authService.login(input);
    success(res, result, '登录成功');
  } catch (err) {
    if (err instanceof ZodError) {
      error(res, ErrorCode.PARAM_ERROR, err.errors[0].message);
    } else if (err instanceof Error) {
      error(res, 10003, err.message);
    }
  }
});

// 刷新 Token
router.post('/refresh-token', async (req: Request, res: Response) => {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) {
      error(res, ErrorCode.PARAM_ERROR, 'refreshToken 不能为空');
      return;
    }
    const result = await authService.refreshToken(refreshToken);
    success(res, result);
  } catch (err) {
    if (err instanceof Error) {
      error(res, ErrorCode.INVALID_TOKEN, err.message, 401);
    }
  }
});

// 修改密码（需登录）
router.put('/password', authMiddleware, async (req: Request, res: Response) => {
  try {
    const input = changePasswordSchema.parse(req.body);
    const result = await authService.changePassword(req.user!.userId, input);
    success(res, result);
  } catch (err) {
    if (err instanceof ZodError) {
      error(res, ErrorCode.PARAM_ERROR, err.errors[0].message);
    } else if (err instanceof Error) {
      error(res, 10003, err.message);
    }
  }
});

export default router;
