import { Request, Response } from 'express';
import prisma from '../utils/prisma';
import {
    createPartnerSchema,
    updatePartnerSchema,
} from '../utils/validation';

/**
 * GET /api/partners
 * 取得所有對象列表
 */
export const getAllPartners = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const userId = req.userId!;

        const partners = await prisma.partner.findMany({
            where: { userId },
            include: {
                interactions: {
                    include: {
                        surveyResponse: true,
                    },
                },
            },
            orderBy: { createdAt: 'desc' },
        });

        // 計算每個對象的統計資料
        const partnersWithStats = partners.map((partner) => {
            const interactions = partner.interactions;
            const surveys = interactions
                .map((i) => i.surveyResponse)
                .filter((s) => s !== null);

            // 計算平均分數
            const avgScores = {
                blockA: 0,
                blockB: 0,
                blockC: 0,
            };

            if (surveys.length > 0) {
                avgScores.blockA =
                    surveys.reduce((sum, s) => sum + s!.blockA_score, 0) /
                    surveys.length;
                avgScores.blockB =
                    surveys.reduce((sum, s) => sum + s!.blockB_score, 0) /
                    surveys.length;
                avgScores.blockC =
                    surveys.reduce((sum, s) => sum + s!.blockC_score, 0) /
                    surveys.length;
            }

            // 最後一次互動日期
            const lastInteraction =
                interactions.length > 0
                    ? interactions.sort(
                        (a, b) =>
                            new Date(b.interactionDate).getTime() -
                            new Date(a.interactionDate).getTime()
                    )[0]
                    : null;

            return {
                id: partner.id,
                nickname: partner.nickname,
                meetingChannel: partner.meetingChannel,
                occupation: partner.occupation,
                birthday: partner.birthday,
                commonTopics: partner.commonTopics,
                isActive: partner.isActive,
                interactionCount: interactions.length,
                lastInteractionDate: lastInteraction?.interactionDate || null,
                avgScore: avgScores,
                createdAt: partner.createdAt,
            };
        });

        res.status(200).json({
            success: true,
            data: partnersWithStats,
        });
    } catch (error: any) {
        res.status(500).json({
            success: false,
            error: error.message || '取得對象列表失敗',
        });
    }
};

/**
 * GET /api/partners/:id
 * 取得單一對象詳情
 */
export const getPartnerById = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const userId = req.userId!;
        const partnerId = parseInt(req.params.id);

        const partner = await prisma.partner.findFirst({
            where: {
                id: partnerId,
                userId,
            },
            include: {
                interactions: {
                    include: {
                        surveyResponse: true,
                    },
                    orderBy: { interactionDate: 'desc' },
                },
            },
        });

        if (!partner) {
            res.status(404).json({
                success: false,
                error: '找不到該對象',
            });
            return;
        }

        res.status(200).json({
            success: true,
            data: partner,
        });
    } catch (error: any) {
        res.status(500).json({
            success: false,
            error: error.message || '取得對象詳情失敗',
        });
    }
};

/**
 * POST /api/partners
 * 新增對象
 */
export const createPartner = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const userId = req.userId!;
        const validatedData = createPartnerSchema.parse(req.body);

        const partner = await prisma.partner.create({
            data: {
                ...validatedData,
                birthday: validatedData.birthday
                    ? new Date(validatedData.birthday)
                    : null,
                userId,
            },
        });

        res.status(201).json({
            success: true,
            data: partner,
        });
    } catch (error: any) {
        res.status(400).json({
            success: false,
            error: error.message || '新增對象失敗',
        });
    }
};

/**
 * PUT /api/partners/:id
 * 更新對象資訊
 */
export const updatePartner = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const userId = req.userId!;
        const partnerId = parseInt(req.params.id);
        const validatedData = updatePartnerSchema.parse(req.body);

        // 檢查是否為該使用者的對象
        const existingPartner = await prisma.partner.findFirst({
            where: {
                id: partnerId,
                userId,
            },
        });

        if (!existingPartner) {
            res.status(404).json({
                success: false,
                error: '找不到該對象',
            });
            return;
        }

        const updatedPartner = await prisma.partner.update({
            where: { id: partnerId },
            data: {
                ...validatedData,
                birthday: validatedData.birthday
                    ? new Date(validatedData.birthday)
                    : undefined,
            },
        });

        res.status(200).json({
            success: true,
            data: updatedPartner,
        });
    } catch (error: any) {
        res.status(400).json({
            success: false,
            error: error.message || '更新對象失敗',
        });
    }
};

/**
 * DELETE /api/partners/:id
 * 刪除對象
 */
export const deletePartner = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const userId = req.userId!;
        const partnerId = parseInt(req.params.id);

        // 檢查是否為該使用者的對象
        const existingPartner = await prisma.partner.findFirst({
            where: {
                id: partnerId,
                userId,
            },
        });

        if (!existingPartner) {
            res.status(404).json({
                success: false,
                error: '找不到該對象',
            });
            return;
        }

        await prisma.partner.delete({
            where: { id: partnerId },
        });

        res.status(200).json({
            success: true,
            message: '對象已刪除',
        });
    } catch (error: any) {
        res.status(500).json({
            success: false,
            error: error.message || '刪除對象失敗',
        });
    }
};
