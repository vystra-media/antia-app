import express from 'express';
import { getAdminSummary } from '../controllers/dashboardController.js';
import { protect, authorize } from '../middlewares/auth.js';

const router = express.Router();
router.get('/admin-summary', protect, authorize('ADMIN'), getAdminSummary);

export default router;