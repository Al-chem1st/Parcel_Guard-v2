import express from 'express';
import { uploadMiddleware, removeDuplicates, previewDuplicates } from '../controllers/excelController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);

router.post('/preview', uploadMiddleware, previewDuplicates);
router.post('/remove-duplicates', uploadMiddleware, removeDuplicates);

export default router;