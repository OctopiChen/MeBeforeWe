// 基礎類型定義
export interface User {
    id: number;
    username: string;
    createdAt: string;
}

export interface Partner {
    id: number;
    nickname: string;
    meetingChannel: string;
    occupation?: string;
    birthday?: string;
    commonTopics?: string;
    isActive: boolean;
    interactionCount?: number;
    lastInteractionDate?: string;
    avgScore?: {
        blockA: number;
        blockB: number;
        blockC: number;
    };
    createdAt: string;
    updatedAt: string;
}

export interface Interaction {
    id: number;
    partnerId: number;
    interactionDate: string;
    type: string;
    stage?: string;
    situation?: string;
    personalFeeling?: string;
    surveyResponse?: SurveyResponse;
    partner?: {
        id: number;
        nickname: string;
    };
    createdAt: string;
    updatedAt: string;
}

export interface SurveyResponse {
    id: number;
    interactionId: number;
    blockX_score: number;
    blockA_score: number;
    blockB_score: number;
    blockC_score: number;
    blockX_details: string;
    blockA_details: string;
    blockB_details: string;
    blockC_details: string;
    recommendation: string;
    createdAt: string;
}

// API 回應類型
export interface ApiResponse<T> {
    success: boolean;
    data?: T;
    error?: string;
    message?: string;
}

// 表單類型
export interface LoginFormData {
    username: string;
    password: string;
}

export interface PartnerFormData {
    nickname: string;
    meetingChannel: string;
    occupation?: string;
    birthday?: string;
    commonTopics?: string;
    isActive: boolean;
}

export interface InteractionFormData {
    partnerId: number;
    interactionDate: string;
    type: string;
    stage?: string;
    situation?: string;
    personalFeeling?: string;
}

export interface SurveyFormData {
    interactionId: number;
    blockX_score: number;
    blockA_score: number;
    blockB_score: number;
    blockC_score: number;
    blockX_details: Record<string, any>;
    blockA_details: Record<string, any>;
    blockB_details: Record<string, any>;
    blockC_details: Record<string, any>;
}
