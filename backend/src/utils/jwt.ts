import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'default-secret-key';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '24h';

/**
 * 生成 JWT token
 * @param userId - 使用者 ID
 * @returns JWT token string
 */
export const generateToken = (userId: number): string => {
    return jwt.sign({ userId }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
};

/**
 * 驗證 JWT token
 * @param token - JWT token string
 * @returns 解碼後的 payload
 * @throws 如果 token 無效或過期
 */
export const verifyToken = (token: string): { userId: number } => {
    try {
        const decoded = jwt.verify(token, JWT_SECRET) as { userId: number };
        return decoded;
    } catch (error) {
        throw new Error('Invalid or expired token');
    }
};
