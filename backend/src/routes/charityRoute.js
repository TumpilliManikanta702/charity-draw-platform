import express from 'express';
const router = express.Router();
import { getCharities, addCharity, updateCharity, deleteCharity } from '../controllers/charityController.js';
import { authMiddleware, adminMiddleware } from '../middlewares/authMiddleware.js';

router.get('/', getCharities); // Public can see charities
router.post('/', authMiddleware, adminMiddleware, addCharity);
router.put('/:id', authMiddleware, adminMiddleware, updateCharity);
router.delete('/:id', authMiddleware, adminMiddleware, deleteCharity);

export default router;
