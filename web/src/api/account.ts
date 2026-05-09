import request from '@/utils/request';
import type { ApiResponse, Account, AccountSummary } from '@/types';

export interface CreateAccountParams {
  name: string;
  type: string;
  balance?: number;
  icon?: string;
}

export interface UpdateAccountParams {
  name?: string;
  icon?: string;
  isDefault?: boolean;
}

export function listAccounts() {
  return request.get<any, ApiResponse<Account[]>>('/accounts');
}

export function getAccountSummary() {
  return request.get<any, ApiResponse<AccountSummary>>('/accounts/summary');
}

export function createAccount(data: CreateAccountParams) {
  return request.post<any, ApiResponse<Account>>('/accounts', data);
}

export function updateAccount(id: string, data: UpdateAccountParams) {
  return request.put<any, ApiResponse<Account>>(`/accounts/${id}`, data);
}

export function deleteAccount(id: string) {
  return request.delete<any, ApiResponse<{ message: string }>>(`/accounts/${id}`);
}
