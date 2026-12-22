import express from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { 
  createOrder, getOrders, updateOrderStatus, getMyOrders, assignInstaller, addPayment, uploadInstallationPhotos, getOrderById, deleteOrder
} from '../controllers/orderController.js';
import { orderFeedbackRouter } from './feedbackRoutes.js';
import { protect, authorize } from '../middlewares/auth.js';

const router = express.Router();
router.use(protect);

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const dir = 'uploads/installation';
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    cb(null, dir);
  },
  filename: function (req, file, cb) {
    cb(null, `inst-${Date.now()}${path.extname(file.originalname)}`);
  }
});
const upload = multer({ storage: storage });

router.route('/').post(authorize('ADMIN'), createOrder).get(authorize('ADMIN'), getOrders);

// '/my-orders' hamesha '/:id' se pehle rehna chahiye
router.get('/my-orders', authorize('CUSTOMER', 'DEALER', 'INSTALLER'), getMyOrders);

router.route('/:id')
  .get(authorize('ADMIN'), getOrderById)
  .delete(authorize('ADMIN'), deleteOrder);

router.use('/:id/feedback', orderFeedbackRouter);
router.patch('/:id/status', authorize('ADMIN', 'VENDOR', 'INSTALLER'), updateOrderStatus);
router.patch('/:id/assign', authorize('ADMIN'), assignInstaller);
router.post('/:id/payments', authorize('ADMIN'), addPayment);
router.post('/:id/photos', authorize('INSTALLER', 'ADMIN'), upload.array('photos', 5), uploadInstallationPhotos);

export default router;