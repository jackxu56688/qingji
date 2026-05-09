import { Router, Request, Response } from 'express';
import type { Router as RouterType } from 'express';
import { StatisticsService } from './statistics.service.js';
import { success, error, ErrorCode } from '../../utils/response.js';
import { authMiddleware } from '../../middleware/auth.js';

const router: RouterType = Router();
const statisticsService = new StatisticsService();

router.use(authMiddleware);

// 月度概览
router.get('/monthly', async (req: Request, res: Response) => {
  try {
    const month = (req.query.month as string) || new Date().toISOString().slice(0, 7);
    if (!/^\d{4}-\d{2}$/.test(month)) {
      error(res, ErrorCode.PARAM_ERROR, '月份格式不正确，应为 YYYY-MM');
      return;
    }
    const result = await statisticsService.monthlyOverview(req.user!.userId, month);
    success(res, result);
  } catch (err) {
    if (err instanceof Error) {
      error(res, 99999, err.message, 500);
    }
  }
});

// 每日趋势
router.get('/daily-trend', async (req: Request, res: Response) => {
  try {
    const month = (req.query.month as string) || new Date().toISOString().slice(0, 7);
    if (!/^\d{4}-\d{2}$/.test(month)) {
      error(res, ErrorCode.PARAM_ERROR, '月份格式不正确，应为 YYYY-MM');
      return;
    }
    const result = await statisticsService.dailyTrend(req.user!.userId, month);
    success(res, result);
  } catch (err) {
    if (err instanceof Error) {
      error(res, 99999, err.message, 500);
    }
  }
});

// 年度概览
router.get('/yearly', async (req: Request, res: Response) => {
  try {
    const year = (req.query.year as string) || new Date().toISOString().slice(0, 4);
    if (!/^\d{4}$/.test(year)) {
      error(res, ErrorCode.PARAM_ERROR, '年份格式不正确，应为 YYYY');
      return;
    }
    const result = await statisticsService.yearlyOverview(req.user!.userId, year);
    success(res, result);
  } catch (err) {
    if (err instanceof Error) {
      error(res, 99999, err.message, 500);
    }
  }
});

export default router;
