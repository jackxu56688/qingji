import request from '@/utils/request';
import type { ApiResponse, LoginParams, RegisterParams, LoginResult } from '@/types';

export function login(data: LoginParams) {
  return request.post<any, ApiResponse<LoginResult>>('/auth/login', data);
}

export function register(data: RegisterParams) {
  return request.post<any, ApiResponse<LoginResult>>('/auth/register', data);
}

export function refreshToken(refreshToken: string) {
  return request.post<any, ApiResponse<{ token: string; refreshToken: string }>>('/auth/refresh-token', { refreshToken });
}

export function changePassword(oldPassword: string, newPassword: string) {
  return request.put<any, ApiResponse<{ message: string }>>('/auth/password', { oldPassword, newPassword });
}
