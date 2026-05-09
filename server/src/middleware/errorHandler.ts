import { Request, Response, NextFunction } from 'express';
import { error, ErrorCode } from '../utils/response.js';

export function errorHandler(err: Error, _req: Request, res: Response, _next: NextFunction): void {
  console.error('[Error]', err.message);

  // Prisma 常见错误
  if (err.message.includes('Unique constraint')) {
    error(res, ErrorCode.PARAM_ERROR, '数据已存在，请勿重复提交');
    return;
  }

  if (err.message.includes('Record to update not found') || err.message.includes('Record to delete not found')) {
    error(res, ErrorCode.NOT_FOUND, '记录不存在');
    return;
  }

  // Zod 验证错误
  if (err.name === 'ZodError') {
    error(res, ErrorCode.PARAM_ERROR, '参数格式错误');
    return;
  }

  // 未知错误
  error(res, 99999, '服务器内部错误', 500);
}
