import request from '@/utils/request';
import type { ApiResponse, Transaction, PaginatedResult } from '@/types';

export interface CreateTransactionParams {
  type: 'INCOME' | 'EXPENSE';
  amount: number;
  categoryId: string;
  accountId: string;
  note?: string;
  date: string;
  tagIds?: string[];
}

export interface UpdateTransactionParams extends Partial<CreateTransactionParams> {}

export interface ListTransactionsParams {
  page?: number;
  pageSize?: number;
  type?: 'INCOME' | 'EXPENSE';
  categoryId?: string;
  accountId?: string;
  startDate?: string;
  endDate?: string;
  keyword?: string;
}

export function createTransaction(data: CreateTransactionParams) {
  return request.post<any, ApiResponse<Transaction>>('/transactions', data);
}

export function listTransactions(params: ListTransactionsParams) {
  return request.get<any, ApiResponse<PaginatedResult<Transaction>>>('/transactions', { params });
}

export function getTransaction(id: string) {
  return request.get<any, ApiResponse<Transaction>>(`/transactions/${id}`);
}

export function updateTransaction(id: string, data: UpdateTransactionParams) {
  return request.put<any, ApiResponse<Transaction>>(`/transactions/${id}`, data);
}

export function deleteTransaction(id: string) {
  return request.delete<any, ApiResponse<{ message: string }>>(`/transactions/${id}`);
}

export function getRecentTransactions(limit = 10) {
  return request.get<any, ApiResponse<Transaction[]>>('/transactions/recent', { params: { limit } });
}
