import { z } from 'zod';

// 登入驗證 Schema
export const loginSchema = z.object({
    username: z.string().min(1, '使用者名稱為必填'),
    password: z.string().min(1, '密碼為必填'),
});

// 新增對象驗證 Schema
export const createPartnerSchema = z.object({
    nickname: z.string().min(1, '代號為必填'),
    meetingChannel: z.string().min(1, '認識管道為必填'),
    occupation: z.string().optional(),
    birthday: z.string().optional(),
    commonTopics: z.string().optional(),
    isActive: z.boolean().default(true),
});

// 更新對象驗證 Schema
export const updatePartnerSchema = z.object({
    nickname: z.string().optional(),
    meetingChannel: z.string().optional(),
    occupation: z.string().optional(),
    birthday: z.string().optional(),
    commonTopics: z.string().optional(),
    isActive: z.boolean().optional(),
});

// 新增互動驗證 Schema
export const createInteractionSchema = z.object({
    partnerId: z.number().int().positive('對象 ID 必須為正整數'),
    interactionDate: z.string(),
    type: z.string().min(1, '互動類型為必填'),
    stage: z.string().optional(),
    situation: z.string().optional(),
    personalFeeling: z.string().optional(),
});

// 更新互動驗證 Schema
export const updateInteractionSchema = z.object({
    interactionDate: z.string().optional(),
    type: z.string().optional(),
    stage: z.string().optional(),
    situation: z.string().optional(),
    personalFeeling: z.string().optional(),
});

// 新增問卷驗證 Schema
export const createSurveySchema = z.object({
    interactionId: z.number().int().positive('互動 ID 必須為正整數'),
    blockX_score: z.number().int().min(0).max(10, '分數必須在 0-10 之間'),
    blockA_score: z.number().int().min(0).max(10, '分數必須在 0-10 之間'),
    blockB_score: z.number().int().min(0).max(10, '分數必須在 0-10 之間'),
    blockC_score: z.number().int().min(0).max(10, '分數必須在 0-10 之間'),
    blockX_details: z.any(),
    blockA_details: z.any(),
    blockB_details: z.any(),
    blockC_details: z.any(),
});
