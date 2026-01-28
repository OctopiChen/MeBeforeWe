import bcrypt from 'bcryptjs';

const SALT_ROUNDS = 10;

/**
 * 使用 bcrypt 加密密碼
 * @param password - 明文密碼
 * @returns 加密後的密碼
 */
export const hashPassword = async (password: string): Promise<string> => {
    return await bcrypt.hash(password, SALT_ROUNDS);
};

/**
 * 比對明文密碼與加密密碼
 * @param plainPassword - 明文密碼
 * @param hashedPassword - 加密後的密碼
 * @returns 是否相符
 */
export const comparePassword = async (
    plainPassword: string,
    hashedPassword: string
): Promise<boolean> => {
    return await bcrypt.compare(plainPassword, hashedPassword);
};
