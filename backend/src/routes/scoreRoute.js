import express from 'express';
const router = express.Router();
import { addScore, getMyScores } from '../controllers/scoreController.js';
import { authMiddleware } from '../middlewares/authMiddleware.js';

router.post('/', authMiddleware, addScore);
router.get('/', authMiddleware, getMyScores);

export default router;
