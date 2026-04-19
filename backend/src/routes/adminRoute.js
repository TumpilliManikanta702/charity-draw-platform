import express from 'express';
const router = express.Router();
import { getAllUsers, getAllScores, updateScore, deleteScore } from '../controllers/adminController.js';
import { authMiddleware, adminMiddleware } from '../middlewares/authMiddleware.js';

router.get('/users', authMiddleware, adminMiddleware, getAllUsers);
router.get('/scores', authMiddleware, adminMiddleware, getAllScores);
router.put('/scores/:id', authMiddleware, adminMiddleware, updateScore);
router.delete('/scores/:id', authMiddleware, adminMiddleware, deleteScore);

export default router;
