import apiClient from './client';
import type { ApiResponse, SurveyResponse, SurveyFormData } from '../types';

/**
 * 取得特定互動的問卷回應
 */
export const getSurveyByInteractionId = async (
    interactionId: number
): Promise<SurveyResponse | null> => {
    try {
        const response = await apiClient.get<ApiResponse<SurveyResponse>>(
            `/surveys/${interactionId}`
        );

        return response.data.data || null;
    } catch (error) {
        // 如果問卷不存在，回傳 null
        return null;
    }
};

/**
 * 提交問卷回應
 */
export const createSurvey = async (
    data: SurveyFormData
): Promise<SurveyResponse> => {
    const response = await apiClient.post<ApiResponse<SurveyResponse>>(
        '/surveys',
        data
    );

    if (!response.data.success || !response.data.data) {
        throw new Error(response.data.error || '提交問卷失敗');
    }

    return response.data.data;
};

/**
 * 更新問卷回應
 */
export const updateSurvey = async (
    id: number,
    data: SurveyFormData
): Promise<SurveyResponse> => {
    const response = await apiClient.put<ApiResponse<SurveyResponse>>(
        `/surveys/${id}`,
        data
    );

    if (!response.data.success || !response.data.data) {
        throw new Error(response.data.error || '更新問卷失敗');
    }

    return response.data.data;
};
