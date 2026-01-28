import { Request, Response } from 'express';
import prisma from '../utils/prisma';
import { generateToken } from '../utils/jwt';
import { comparePassword } from '../utils/password';
import { loginSchema } from '../utils/validation';

/**
 * POST /api/auth/login
 * 使用者登入
 */
export const login = async (req: Request, res: Response): Promise<void> => {
    try {
        const validatedData = loginSchema.parse(req.body);
        const { username, password } = validatedData;

        // 查詢使用者
        const user = await prisma.user.findUnique({
            where: { username },
        });

        if (!user) {
            res.status(401).json({
                success: false,
                error: '使用者名稱或密碼錯誤',
            });
            return;
        }

        // 驗證密碼
        const isPasswordValid = await comparePassword(password, user.password);

        if (!isPasswordValid) {
            res.status(401).json({
                success: false,
                error: '使用者名稱或密碼錯誤',
            });
            return;
        }

        // 生成 JWT token
        const token = generateToken(user.id);

        res.status(200).json({
            success: true,
            data: {
                token,
                user: {
                    id: user.id,
                    username: user.username,
                },
            },
        });
    } catch (error: any) {
        res.status(400).json({
            success: false,
            error: error.message || '登入失敗',
        });
    }
};

/**
 * GET /api/auth/me
 * 取得當前使用者資訊
 */
export const getCurrentUser = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const userId = req.userId;

        if (!userId) {
            res.status(401).json({
                success: false,
                error: '未授權',
            });
            return;
        }

        const user = await prisma.user.findUnique({
            where: { id: userId },
            select: {
                id: true,
                username: true,
                createdAt: true,
            },
        });

        if (!user) {
            res.status(404).json({
                success: false,
                error: '找不到使用者',
            });
            return;
        }

        res.status(200).json({
            success: true,
            data: user,
        });
    } catch (error: any) {
        res.status(500).json({
            success: false,
            error: error.message || '取得使用者資訊失敗',
        });
    }
};
