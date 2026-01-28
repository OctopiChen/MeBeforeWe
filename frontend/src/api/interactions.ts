import apiClient from './client';
import type { ApiResponse, Interaction, InteractionFormData } from '../types';

/**
 * 取得所有互動記錄
 */
export const getAllInteractions = async (): Promise<Interaction[]> => {
    const response = await apiClient.get<ApiResponse<Interaction[]>>('/interactions');

    if (!response.data.success || !response.data.data) {
        throw new Error(response.data.error || '取得互動記錄失敗');
    }

    return response.data.data;
};

/**
 * 取得單一互動詳情
 */
export const getInteractionById = async (id: number): Promise<Interaction> => {
    const response = await apiClient.get<ApiResponse<Interaction>>(
        `/interactions/${id}`
    );

    if (!response.data.success || !response.data.data) {
        throw new Error(response.data.error || '取得互動詳情失敗');
    }

    return response.data.data;
};

/**
 * 取得特定對象的所有互動
 */
export const getInteractionsByPartnerId = async (
    partnerId: number
): Promise<Interaction[]> => {
    const response = await apiClient.get<ApiResponse<Interaction[]>>(
        `/partners/${partnerId}/interactions`
    );

    if (!response.data.success || !response.data.data) {
        throw new Error(response.data.error || '取得互動記錄失敗');
    }

    return response.data.data;
};

/**
 * 新增互動記錄
 */
export const createInteraction = async (
    data: InteractionFormData
): Promise<Interaction> => {
    const response = await apiClient.post<ApiResponse<Interaction>>(
        '/interactions',
        data
    );

    if (!response.data.success || !response.data.data) {
        throw new Error(response.data.error || '新增互動記錄失敗');
    }

    return response.data.data;
};

/**
 * 更新互動記錄
 */
export const updateInteraction = async (
    id: number,
    data: Partial<InteractionFormData>
): Promise<Interaction> => {
    const response = await apiClient.put<ApiResponse<Interaction>>(
        `/interactions/${id}`,
        data
    );

    if (!response.data.success || !response.data.data) {
        throw new Error(response.data.error || '更新互動記錄失敗');
    }

    return response.data.data;
};

/**
 * 刪除互動記錄
 */
export const deleteInteraction = async (id: number): Promise<void> => {
    const response = await apiClient.delete<ApiResponse<void>>(
        `/interactions/${id}`
    );

    if (!response.data.success) {
        throw new Error(response.data.error || '刪除互動記錄失敗');
    }
};
