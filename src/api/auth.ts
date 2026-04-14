import axiosInstance from './axios';
import type { ApiResponse, AuthUser, LoginBody, RegisterBody } from '../types';

export async function register(body: RegisterBody): Promise<AuthUser> {
  const res = await axiosInstance.post<ApiResponse<AuthUser>>('/users/register', body);
  return res.data.data;
}

export async function login(body: LoginBody): Promise<string> {
  const res = await axiosInstance.post<ApiResponse<{ token: string }>>('/users/login', body);
  return res.data.data.token;
}
