import { Router } from 'express';
import * as authController from '../controllers/authController';
import * as partnerController from '../controllers/partnerController';
import * as interactionController from '../controllers/interactionController';
import * as surveyController from '../controllers/surveyController';
import { authMiddleware } from '../middleware/auth';

const router = Router();

// ==================== 認證路由 ====================
// POST /api/auth/login - 登入（不需要認證）
router.post('/auth/login', authController.login);

// GET /api/auth/me - 取得當前使用者（需要認證）
router.get('/auth/me', authMiddleware, authController.getCurrentUser);

// ==================== 對象管理路由 ====================
// GET /api/partners - 取得所有對象
router.get('/partners', authMiddleware, partnerController.getAllPartners);

// GET /api/partners/:id - 取得單一對象
router.get('/partners/:id', authMiddleware, partnerController.getPartnerById);

// POST /api/partners - 新增對象
router.post('/partners', authMiddleware, partnerController.createPartner);

// PUT /api/partners/:id - 更新對象
router.put('/partners/:id', authMiddleware, partnerController.updatePartner);

// DELETE /api/partners/:id - 刪除對象
router.delete('/partners/:id', authMiddleware, partnerController.deletePartner);

// ==================== 互動軌跡路由 ====================
// GET /api/interactions - 取得所有互動
router.get(
    '/interactions',
    authMiddleware,
    interactionController.getAllInteractions
);

// GET /api/interactions/:id - 取得單一互動
router.get(
    '/interactions/:id',
    authMiddleware,
    interactionController.getInteractionById
);

// GET /api/partners/:partnerId/interactions - 取得特定對象的互動
router.get(
    '/partners/:partnerId/interactions',
    authMiddleware,
    interactionController.getInteractionsByPartnerId
);

// POST /api/interactions - 新增互動
router.post(
    '/interactions',
    authMiddleware,
    interactionController.createInteraction
);

// PUT /api/interactions/:id - 更新互動
router.put(
    '/interactions/:id',
    authMiddleware,
    interactionController.updateInteraction
);

// DELETE /api/interactions/:id - 刪除互動
router.delete(
    '/interactions/:id',
    authMiddleware,
    interactionController.deleteInteraction
);

// ==================== 問卷路由 ====================
// GET /api/surveys/:interactionId - 取得問卷
router.get(
    '/surveys/:interactionId',
    authMiddleware,
    surveyController.getSurveyByInteractionId
);

// POST /api/surveys - 提交問卷
router.post('/surveys', authMiddleware, surveyController.createSurvey);

// PUT /api/surveys/:id - 更新問卷
router.put('/surveys/:id', authMiddleware, surveyController.updateSurvey);

export default router;
