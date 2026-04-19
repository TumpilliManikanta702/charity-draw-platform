import express from 'express';
const router = express.Router();
import { triggerDraw, getRecentDraws, getMyWinnings } from '../controllers/drawController.js';
import { authMiddleware, adminMiddleware } from '../middlewares/authMiddleware.js';

router.post('/trigger', authMiddleware, adminMiddleware, triggerDraw);
router.get('/', authMiddleware, getRecentDraws);
router.get('/my-winnings', authMiddleware, getMyWinnings);

export default router;
