import express from 'express';
import { listBranches, report, createBranch, updateBranch, payout } from '../controllers/branchController.js';
import { protect, authorize } from '../middlewares/auth.js';

const router = express.Router();
router.use(protect);

router.get('/report', authorize('ADMIN', 'FRANCHISE'), report);
router.route('/').get(authorize('ADMIN'), listBranches).post(authorize('ADMIN'), createBranch);
router.patch('/orders/:orderId/payout', authorize('ADMIN'), payout);
router.patch('/:id', authorize('ADMIN'), updateBranch);

export default router;
