import express, { Application } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import routes from './routes/index';
import { errorHandler } from './middleware/errorHandler';

// 載入環境變數
dotenv.config();

const app: Application = express();

// ==================== 中介軟體 ====================

// CORS 設定
const corsOptions = {
    origin: process.env.FRONTEND_URL || 'http://localhost:5173',
    credentials: true,
};
app.use(cors(corsOptions));

// JSON 解析
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ==================== 路由 ====================
app.use('/api', routes);

// 健康檢查
app.get('/health', (_req, res) => {
    res.json({
        success: true,
        message: 'MeBeforeWe API is running',
        timestamp: new Date().toISOString(),
    });
});

// ==================== 錯誤處理 ====================
app.use(errorHandler);

export default app;
