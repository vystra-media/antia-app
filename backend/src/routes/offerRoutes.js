import express from 'express';
import { createOffer, getOffers, getActiveOffers, deleteOffer, updateOffer } from '../controllers/offerController.js';
import { protect, authorize } from '../middlewares/auth.js';

const router = express.Router();
router.use(protect);

// Customer / Vendor ke liye
router.get('/active', getActiveOffers); 

// Admin ke liye
router.route('/')
  .post(authorize('ADMIN'), createOffer)
  .get(authorize('ADMIN'), getOffers);

router.route('/:id')
  .put(authorize('ADMIN'), updateOffer)
  .delete(authorize('ADMIN'), deleteOffer);

export default router;