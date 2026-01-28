import { Request, Response, NextFunction } from 'express';

/**
 * 全域錯誤處理中介軟體
 */
export const errorHandler = (
    err: Error,
    req: Request,
    res: Response,
    next: NextFunction
): void => {
    console.error('Error:', err);

    res.status(500).json({
        success: false,
        error: err.message || '伺服器內部錯誤',
    });
};
