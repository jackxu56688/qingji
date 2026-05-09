import express, { Express } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { config } from './config/index.js';
import { generalLimiter, authLimiter } from './middleware/rateLimit.js';
import { errorHandler } from './middleware/errorHandler.js';
import authRoutes from './modules/auth/auth.routes.js';
import transactionRoutes from './modules/transaction/transaction.routes.js';
import categoryRoutes from './modules/category/category.routes.js';
import accountRoutes from './modules/account/account.routes.js';
import statisticsRoutes from './modules/statistics/statistics.routes.js';
import budgetRoutes from './modules/budget/budget.routes.js';
import tagRoutes from './modules/tag/tag.routes.js';

const app: Express = express();

// ===== 安全中间件 =====
app.use(helmet());
app.use(cors({
  origin: config.env === 'production'
    ? false
    : ['http://localhost:5173', 'http://localhost:3000'],
  credentials: true,
}));
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));

// ===== 频率限制 =====
app.use(generalLimiter);

// ===== 健康检查 =====
app.get('/api/v1/health', (_req, res) => {
  res.json({ code: 0, message: 'ok', data: { status: 'healthy', timestamp: new Date().toISOString() } });
});

// ===== 路由 =====
app.use('/api/v1/auth', authLimiter, authRoutes);
app.use('/api/v1/transactions', transactionRoutes);
app.use('/api/v1/categories', categoryRoutes);
app.use('/api/v1/accounts', accountRoutes);
app.use('/api/v1/statistics', statisticsRoutes);
app.use('/api/v1/budgets', budgetRoutes);
app.use('/api/v1/tags', tagRoutes);

// ===== 404 处理 =====
app.use((_req, res) => {
  res.status(404).json({ code: 10004, message: '接口不存在', data: null });
});

// ===== 错误处理 =====
app.use(errorHandler);

// ===== 启动 =====
app.listen(config.port, () => {
  console.log(`🚀 轻记后端服务已启动: http://localhost:${config.port}`);
  console.log(`📝 环境: ${config.env}`);
});

export default app;
