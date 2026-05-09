import request from '@/utils/request';
import type { ApiResponse, MonthlyOverview, DailyTrend } from '@/types';

export interface YearlyOverview {
  year: string;
  totalIncome: number;
  totalExpense: number;
  balance: number;
  monthly: { month: string; income: number; expense: number }[];
}

export function getMonthlyOverview(month: string) {
  return request.get<any, ApiResponse<MonthlyOverview>>('/statistics/monthly', { params: { month } });
}

export function getDailyTrend(month: string) {
  return request.get<any, ApiResponse<DailyTrend[]>>('/statistics/daily-trend', { params: { month } });
}

export function getYearlyOverview(year: string) {
  return request.get<any, ApiResponse<YearlyOverview>>('/statistics/yearly', { params: { year } });
}
