import express from 'express';
import { register, login, logout, getMe, updateCourierCredentials } from '../controllers/authController.js';
import { protect } from '../middleware/authMiddleware.js';
import { body } from 'express-validator';

const router = express.Router();

router.post('/register', [
  body('name').trim().notEmpty(),
  body('email').isEmail().normalizeEmail(),
  body('password').isLength({ min: 6 })
], register);

router.post('/login', [
  body('email').isEmail().normalizeEmail(),
  body('password').notEmpty()
], login);

router.post('/logout', logout);
router.get('/me', protect, getMe);
router.put('/courier-credentials', protect, updateCourierCredentials);

export default router;