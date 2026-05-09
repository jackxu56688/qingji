export interface ApiResponse<T = unknown> {
  code: number;
  message: string;
  data: T;
}

export interface LoginParams {
  phone: string;
  password: string;
}

export interface RegisterParams {
  phone: string;
  password: string;
  nickname?: string;
}

export interface UserInfo {
  id: string;
  phone: string;
  nickname: string;
  avatar: string | null;
}

export interface LoginResult {
  token: string;
  refreshToken: string;
  user: UserInfo;
}

export interface Transaction {
  id: string;
  type: 'INCOME' | 'EXPENSE';
  amount: number;
  note: string | null;
  date: string;
  category: { id: string; name: string; icon: string; color: string };
  account: { id: string; name: string; type: string };
  tags: { id: string; name: string; color: string }[];
  createdAt: string;
  updatedAt: string;
}

export interface Category {
  id: string;
  name: string;
  type: 'INCOME' | 'EXPENSE';
  icon: string;
  color: string;
  isSystem: boolean;
}

export interface Account {
  id: string;
  name: string;
  type: string;
  balance: number;
  icon: string;
  isDefault: boolean;
}

export interface AccountSummary {
  totalAssets: number;
  totalLiabilities: number;
  netAssets: number;
  byType: Record<string, number>;
}

export interface Budget {
  id: string;
  categoryId: string | null;
  category: { name: string; icon: string; color: string } | null;
  amount: number;
  spent: number;
  remaining: number;
  percentage: number;
}

export interface Tag {
  id: string;
  name: string;
  color: string;
}

export interface MonthlyOverview {
  totalIncome: number;
  totalExpense: number;
  balance: number;
  expenseByCategory: { name: string; icon: string; color: string; amount: number }[];
  incomeByCategory: { name: string; icon: string; color: string; amount: number }[];
}

export interface DailyTrend {
  date: string;
  income: number;
  expense: number;
}

export interface PaginatedResult<T> {
  list: T[];
  total: number;
  page: number;
  pageSize: number;
}
