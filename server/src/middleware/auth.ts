import { Request, Response, NextFunction } from 'express';
import { verifyToken, JwtPayload } from '../utils/jwt.js';
import { error, ErrorCode } from '../utils/response.js';

// 扩展 Express Request 类型
declare global {
  namespace Express {
    interface Request {
      user?: JwtPayload;
    }
  }
}

export function authMiddleware(req: Request, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    error(res, ErrorCode.UNAUTHORIZED, '未登录或登录已过期', 401);
    return;
  }

  const token = authHeader.slice(7);

  try {
    const payload = verifyToken(token);
    req.user = payload;
    next();
  } catch (err) {
    if (err instanceof Error && err.name === 'TokenExpiredError') {
      error(res, ErrorCode.TOKEN_EXPIRED, '登录已过期，请重新登录', 401);
    } else {
      error(res, ErrorCode.INVALID_TOKEN, '无效的登录凭证', 401);
    }
  }
}
