import { Request, Response, NextFunction } from 'express';
import { verifyToken } from '../utils/jwt';

// 擴展 Express Request 型別以包含 userId
declare global {
    namespace Express {
        interface Request {
            userId?: number;
        }
    }
}

/**
 * 認證中介軟體 - 驗證 JWT token
 */
export const authMiddleware = (
    req: Request,
    res: Response,
    next: NextFunction
): void => {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            res.status(401).json({
                success: false,
                error: '缺少認證 token',
            });
            return;
        }

        const token = authHeader.split(' ')[1];
        const decoded = verifyToken(token);

        req.userId = decoded.userId;
        next();
    } catch (error) {
        res.status(401).json({
            success: false,
            error: 'Invalid or expired token',
        });
    }
};
