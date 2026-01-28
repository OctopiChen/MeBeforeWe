import { Request, Response } from 'express';
import prisma from '../utils/prisma';
import { createSurveySchema } from '../utils/validation';

/**
 * 評分邏輯：根據四區塊分數生成建議
 */
const generateRecommendation = (scores: {
    blockX: number;
    blockA: number;
    blockB: number;
    blockC: number;
}): string => {
    if (scores.blockX >= 5) {
        return '建議終止';
    }

    if (scores.blockA < 5 && scores.blockB < 5) {
        return '建議重新考慮';
    }

    if (scores.blockA >= 7 && scores.blockB >= 7) {
        return '繼續/增加投入';
    }

    return '持續改善';
};

/**
 * GET /api/surveys/:interactionId
 * 取得特定互動的問卷回應
 */
export const getSurveyByInteractionId = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const userId = req.userId!;
        const interactionId = parseInt(req.params.interactionId);

        // 驗證互動是否屬於該使用者
        const interaction = await prisma.interaction.findFirst({
            where: {
                id: interactionId,
                userId,
            },
        });

        if (!interaction) {
            res.status(404).json({
                success: false,
                error: '找不到該互動記錄',
            });
            return;
        }

        const survey = await prisma.surveyResponse.findUnique({
            where: { interactionId },
        });

        res.status(200).json({
            success: true,
            data: survey,
        });
    } catch (error: any) {
        res.status(500).json({
            success: false,
            error: error.message || '取得問卷回應失敗',
        });
    }
};

/**
 * POST /api/surveys
 * 提交問卷回應
 */
export const createSurvey = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const userId = req.userId!;
        const validatedData = createSurveySchema.parse(req.body);

        // 驗證互動是否屬於該使用者
        const interaction = await prisma.interaction.findFirst({
            where: {
                id: validatedData.interactionId,
                userId,
            },
        });

        if (!interaction) {
            res.status(404).json({
                success: false,
                error: '找不到該互動記錄',
            });
            return;
        }

        // 檢查是否已有問卷
        const existingSurvey = await prisma.surveyResponse.findUnique({
            where: { interactionId: validatedData.interactionId },
        });

        if (existingSurvey) {
            res.status(400).json({
                success: false,
                error: '該互動已有問卷回應',
            });
            return;
        }

        // 生成建議
        const recommendation = generateRecommendation({
            blockX: validatedData.blockX_score,
            blockA: validatedData.blockA_score,
            blockB: validatedData.blockB_score,
            blockC: validatedData.blockC_score,
        });

        // 儲存問卷
        const survey = await prisma.surveyResponse.create({
            data: {
                interactionId: validatedData.interactionId,
                blockX_score: validatedData.blockX_score,
                blockA_score: validatedData.blockA_score,
                blockB_score: validatedData.blockB_score,
                blockC_score: validatedData.blockC_score,
                blockX_details: JSON.stringify(validatedData.blockX_details),
                blockA_details: JSON.stringify(validatedData.blockA_details),
                blockB_details: JSON.stringify(validatedData.blockB_details),
                blockC_details: JSON.stringify(validatedData.blockC_details),
                recommendation,
            },
        });

        res.status(201).json({
            success: true,
            data: survey,
        });
    } catch (error: any) {
        res.status(400).json({
            success: false,
            error: error.message || '提交問卷失敗',
        });
    }
};

/**
 * PUT /api/surveys/:id
 * 更新問卷回應
 */
export const updateSurvey = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const userId = req.userId!;
        const surveyId = parseInt(req.params.id);
        const validatedData = createSurveySchema.parse(req.body);

        // 驗證問卷是否屬於該使用者
        const existingSurvey = await prisma.surveyResponse.findUnique({
            where: { id: surveyId },
            include: {
                interaction: true,
            },
        });

        if (!existingSurvey || existingSurvey.interaction.userId !== userId) {
            res.status(404).json({
                success: false,
                error: '找不到該問卷',
            });
            return;
        }

        // 重新生成建議
        const recommendation = generateRecommendation({
            blockX: validatedData.blockX_score,
            blockA: validatedData.blockA_score,
            blockB: validatedData.blockB_score,
            blockC: validatedData.blockC_score,
        });

        const updatedSurvey = await prisma.surveyResponse.update({
            where: { id: surveyId },
            data: {
                blockX_score: validatedData.blockX_score,
                blockA_score: validatedData.blockA_score,
                blockB_score: validatedData.blockB_score,
                blockC_score: validatedData.blockC_score,
                blockX_details: JSON.stringify(validatedData.blockX_details),
                blockA_details: JSON.stringify(validatedData.blockA_details),
                blockB_details: JSON.stringify(validatedData.blockB_details),
                blockC_details: JSON.stringify(validatedData.blockC_details),
                recommendation,
            },
        });

        res.status(200).json({
            success: true,
            data: updatedSurvey,
        });
    } catch (error: any) {
        res.status(400).json({
            success: false,
            error: error.message || '更新問卷失敗',
        });
    }
};
