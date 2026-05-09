import { Response } from 'express';

export interface ApiResponse<T = unknown> {
  code: number;
  message: string;
  data: T;
}

export function success<T>(res: Response, data: T, message = 'success'): void {
  res.json({
    code: 0,
    message,
    data,
  } as ApiResponse<T>);
}

export function error(res: Response, code: number, message: string, statusCode = 400): void {
  res.status(statusCode).json({
    code,
    message,
    data: null,
  } as ApiResponse<null>);
}

// 常用错误码
export const ErrorCode = {
  // 通用 1xxxx
  PARAM_ERROR: 10001,
  UNAUTHORIZED: 10002,
  FORBIDDEN: 10003,
  NOT_FOUND: 10004,
  TOO_MANY_REQUESTS: 10005,

  // 认证 10xxx
  USER_NOT_FOUND: 10001,
  PHONE_EXISTS: 10002,
  INVALID_PASSWORD: 10003,
  INVALID_TOKEN: 10004,
  TOKEN_EXPIRED: 10005,

  // 记账 20xxx
  TRANSACTION_NOT_FOUND: 20001,
  CATEGORY_NOT_FOUND: 20002,
  ACCOUNT_NOT_FOUND: 20003,
  INSUFFICIENT_BALANCE: 20004,

  // 预算 30xxx
  BUDGET_NOT_FOUND: 30001,
  BUDGET_EXCEEDED: 30002,
} as const;
