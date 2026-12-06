import express from 'express';
import { checkRisk, bulkCheckRisk } from '../controllers/riskController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);

router.post('/check', checkRisk);
router.post('/bulk-check', bulkCheckRisk);

export default router;