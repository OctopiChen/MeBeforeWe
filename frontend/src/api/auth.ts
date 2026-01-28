import apiClient from './client';
import type { ApiResponse, User, LoginFormData } from '../types';

/**
 * 使用者登入
 */
export const login = async (
    credentials: LoginFormData
): Promise<{ token: string; user: User }> => {
    const response = await apiClient.post<
        ApiResponse<{ token: string; user: User }>
    >('/auth/login', credentials);

    if (!response.data.success || !response.data.data) {
        throw new Error(response.data.error || '登入失敗');
    }

    return response.data.data;
};

/**
 * 取得當前使用者資訊
 */
export const getCurrentUser = async (): Promise<User> => {
    const response = await apiClient.get<ApiResponse<User>>('/auth/me');

    if (!response.data.success || !response.data.data) {
        throw new Error(response.data.error || '取得使用者資訊失敗');
    }

    return response.data.data;
};

/**
 * 登出
 */
export const logout = (): void => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
};
