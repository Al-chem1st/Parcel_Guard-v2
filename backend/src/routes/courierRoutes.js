import express from 'express';
import { syncCouriers, getDashboard, getUnpaidCOD, getSyncLogs } from '../controllers/courierController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);

router.post('/sync', syncCouriers);
router.get('/dashboard', getDashboard);
router.get('/unpaid-cod', getUnpaidCOD);
router.get('/sync-logs', getSyncLogs);

export default router;