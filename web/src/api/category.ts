import request from '@/utils/request';
import type { ApiResponse, Category } from '@/types';

export interface CreateCategoryParams {
  name: string;
  type: 'INCOME' | 'EXPENSE';
  icon?: string;
  color?: string;
}

export interface UpdateCategoryParams {
  name?: string;
  icon?: string;
  color?: string;
  isArchived?: boolean;
}

export function listCategories(type?: string) {
  return request.get<any, ApiResponse<Category[]>>('/categories', { params: { type } });
}

export function createCategory(data: CreateCategoryParams) {
  return request.post<any, ApiResponse<Category>>('/categories', data);
}

export function updateCategory(id: string, data: UpdateCategoryParams) {
  return request.put<any, ApiResponse<Category>>(`/categories/${id}`, data);
}

export function deleteCategory(id: string) {
  return request.delete<any, ApiResponse<{ message: string }>>(`/categories/${id}`);
}
