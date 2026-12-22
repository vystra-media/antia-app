import express from 'express';
import { getLeads, createLead, updateLead } from '../controllers/leadController.js';
import { protect, authorize } from '../middlewares/auth.js';

const router = express.Router();
router.use(protect);
router.route('/').get(authorize('ADMIN', 'DEALER', 'SALES', 'FRANCHISE'), getLeads).post(authorize('ADMIN', 'DEALER', 'SALES', 'FRANCHISE'), createLead);
router.patch('/:id', authorize('ADMIN', 'SALES', 'FRANCHISE'), updateLead);

export default router;
