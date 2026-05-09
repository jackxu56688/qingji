import rateLimit from 'express-rate-limit';

// 通用频率限制：每分钟 100 次
export const generalLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 100,
  message: {
    code: 10005,
    message: '请求过于频繁，请稍后再试',
    data: null,
  },
  standardHeaders: true,
  legacyHeaders: false,
});

// 登录频率限制：每分钟 10 次
export const authLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 10,
  message: {
    code: 10005,
    message: '登录尝试过于频繁，请稍后再试',
    data: null,
  },
  standardHeaders: true,
  legacyHeaders: false,
});
