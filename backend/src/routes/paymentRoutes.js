import express from 'express';
import { getAllPayments, deletePayment } from '../controllers/paymentController.js';
import { protect, authorize } from '../middlewares/auth.js';

const router = express.Router();
router.use(protect);
router.use(authorize('ADMIN'));

router.get('/', getAllPayments);
router.delete('/:id', deletePayment);

export default router;