import { Request, Response } from 'express';
import prisma from '../utils/prisma';
import {
    createInteractionSchema,
    updateInteractionSchema,
} from '../utils/validation';

/**
 * GET /api/interactions
 * 取得所有互動記錄
 */
export const getAllInteractions = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const userId = req.userId!;

        const interactions = await prisma.interaction.findMany({
            where: { userId },
            include: {
                partner: {
                    select: {
                        id: true,
                        nickname: true,
                    },
                },
                surveyResponse: true,
            },
            orderBy: { interactionDate: 'desc' },
        });

        res.status(200).json({
            success: true,
            data: interactions,
        });
    } catch (error: any) {
        res.status(500).json({
            success: false,
            error: error.message || '取得互動記錄失敗',
        });
    }
};

/**
 * GET /api/interactions/:id
 * 取得單一互動詳情
 */
export const getInteractionById = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const userId = req.userId!;
        const interactionId = parseInt(req.params.id);

        const interaction = await prisma.interaction.findFirst({
            where: {
                id: interactionId,
                userId,
            },
            include: {
                partner: true,
                surveyResponse: true,
            },
        });

        if (!interaction) {
            res.status(404).json({
                success: false,
                error: '找不到該互動記錄',
            });
            return;
        }

        res.status(200).json({
            success: true,
            data: interaction,
        });
    } catch (error: any) {
        res.status(500).json({
            success: false,
            error: error.message || '取得互動詳情失敗',
        });
    }
};

/**
 * GET /api/partners/:partnerId/interactions
 * 取得特定對象的所有互動
 */
export const getInteractionsByPartnerId = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const userId = req.userId!;
        const partnerId = parseInt(req.params.partnerId);

        // 驗證對象是否屬於該使用者
        const partner = await prisma.partner.findFirst({
            where: {
                id: partnerId,
                userId,
            },
        });

        if (!partner) {
            res.status(404).json({
                success: false,
                error: '找不到該對象',
            });
            return;
        }

        const interactions = await prisma.interaction.findMany({
            where: { partnerId },
            include: {
                surveyResponse: true,
            },
            orderBy: { interactionDate: 'desc' },
        });

        res.status(200).json({
            success: true,
            data: interactions,
        });
    } catch (error: any) {
        res.status(500).json({
            success: false,
            error: error.message || '取得互動記錄失敗',
        });
    }
};

/**
 * POST /api/interactions
 * 新增互動記錄
 */
export const createInteraction = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const userId = req.userId!;
        const validatedData = createInteractionSchema.parse(req.body);

        // 驗證對象是否屬於該使用者
        const partner = await prisma.partner.findFirst({
            where: {
                id: validatedData.partnerId,
                userId,
            },
        });

        if (!partner) {
            res.status(404).json({
                success: false,
                error: '找不到該對象',
            });
            return;
        }

        const interaction = await prisma.interaction.create({
            data: {
                ...validatedData,
                interactionDate: new Date(validatedData.interactionDate),
                userId,
            },
        });

        res.status(201).json({
            success: true,
            data: interaction,
        });
    } catch (error: any) {
        res.status(400).json({
            success: false,
            error: error.message || '新增互動記錄失敗',
        });
    }
};

/**
 * PUT /api/interactions/:id
 * 更新互動記錄
 */
export const updateInteraction = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const userId = req.userId!;
        const interactionId = parseInt(req.params.id);
        const validatedData = updateInteractionSchema.parse(req.body);

        // 檢查是否為該使用者的互動記錄
        const existingInteraction = await prisma.interaction.findFirst({
            where: {
                id: interactionId,
                userId,
            },
        });

        if (!existingInteraction) {
            res.status(404).json({
                success: false,
                error: '找不到該互動記錄',
            });
            return;
        }

        const updatedInteraction = await prisma.interaction.update({
            where: { id: interactionId },
            data: {
                ...validatedData,
                interactionDate: validatedData.interactionDate
                    ? new Date(validatedData.interactionDate)
                    : undefined,
            },
        });

        res.status(200).json({
            success: true,
            data: updatedInteraction,
        });
    } catch (error: any) {
        res.status(400).json({
            success: false,
            error: error.message || '更新互動記錄失敗',
        });
    }
};

/**
 * DELETE /api/interactions/:id
 * 刪除互動記錄
 */
export const deleteInteraction = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const userId = req.userId!;
        const interactionId = parseInt(req.params.id);

        // 檢查是否為該使用者的互動記錄
        const existingInteraction = await prisma.interaction.findFirst({
            where: {
                id: interactionId,
                userId,
            },
        });

        if (!existingInteraction) {
            res.status(404).json({
                success: false,
                error: '找不到該互動記錄',
            });
            return;
        }

        await prisma.interaction.delete({
            where: { id: interactionId },
        });

        res.status(200).json({
            success: true,
            message: '互動記錄已刪除',
        });
    } catch (error: any) {
        res.status(500).json({
            success: false,
            error: error.message || '刪除互動記錄失敗',
        });
    }
};
