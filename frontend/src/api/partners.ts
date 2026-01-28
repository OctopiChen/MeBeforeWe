import apiClient from './client';
import type { ApiResponse, Partner, PartnerFormData } from '../types';

/**
 * 取得所有對象列表
 */
export const getAllPartners = async (): Promise<Partner[]> => {
    const response = await apiClient.get<ApiResponse<Partner[]>>('/partners');

    if (!response.data.success || !response.data.data) {
        throw new Error(response.data.error || '取得對象列表失敗');
    }

    return response.data.data;
};

/**
 * 取得單一對象詳情
 */
export const getPartnerById = async (id: number): Promise<Partner> => {
    const response = await apiClient.get<ApiResponse<Partner>>(`/partners/${id}`);

    if (!response.data.success || !response.data.data) {
        throw new Error(response.data.error || '取得對象詳情失敗');
    }

    return response.data.data;
};

/**
 * 新增對象
 */
export const createPartner = async (data: PartnerFormData): Promise<Partner> => {
    const response = await apiClient.post<ApiResponse<Partner>>('/partners', data);

    if (!response.data.success || !response.data.data) {
        throw new Error(response.data.error || '新增對象失敗');
    }

    return response.data.data;
};

/**
 * 更新對象
 */
export const updatePartner = async (
    id: number,
    data: Partial<PartnerFormData>
): Promise<Partner> => {
    const response = await apiClient.put<ApiResponse<Partner>>(
        `/partners/${id}`,
        data
    );

    if (!response.data.success || !response.data.data) {
        throw new Error(response.data.error || '更新對象失敗');
    }

    return response.data.data;
};

/**
 * 刪除對象
 */
export const deletePartner = async (id: number): Promise<void> => {
    const response = await apiClient.delete<ApiResponse<void>>(`/partners/${id}`);

    if (!response.data.success) {
        throw new Error(response.data.error || '刪除對象失敗');
    }
};
