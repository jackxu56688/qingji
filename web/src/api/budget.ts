import request from '@/utils/request';
import type { ApiResponse, Budget, Tag } from '@/types';

export function listBudgets(month: string) {
  return request.get<any, ApiResponse<Budget[]>>('/budgets', { params: { month } });
}

export function createBudget(data: { categoryId?: string; amount: number; month: string }) {
  return request.post<any, ApiResponse<Budget>>('/budgets', data);
}

export function updateBudget(id: string, data: { amount: number }) {
  return request.put<any, ApiResponse<Budget>>(`/budgets/${id}`, data);
}

export function deleteBudget(id: string) {
  return request.delete<any, ApiResponse<{ message: string }>>(`/budgets/${id}`);
}

export function listTags() {
  return request.get<any, ApiResponse<Tag[]>>('/tags');
}

export function createTag(data: { name: string; color?: string }) {
  return request.post<any, ApiResponse<Tag>>('/tags', data);
}

export function deleteTag(id: string) {
  return request.delete<any, ApiResponse<{ message: string }>>(`/tags/${id}`);
}
