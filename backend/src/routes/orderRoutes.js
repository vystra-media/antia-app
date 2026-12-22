import express from 'express';
import multer from 'multer';
import { v2 as cloudinary } from 'cloudinary';
import { CloudinaryStorage } from 'multer-storage-cloudinary';
import { 
  createOrder, getOrders, updateOrderStatus, getMyOrders, assignInstaller, addPayment, uploadInstallationPhotos, getOrderById, deleteOrder, issueCertificate
} from '../controllers/orderController.js';
import { orderFeedbackRouter } from './feedbackRoutes.js';
import { protect, authorize } from '../middlewares/auth.js';

const router = express.Router();
router.use(protect);

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

// Photos Cloudinary par save hoti hain (Render ki disk se delete ho jaati thi)
const storage = new CloudinaryStorage({
  cloudinary,
  params: { folder: 'antia_installations', allowed_formats: ['jpg', 'png', 'jpeg', 'webp'] }
});
const upload = multer({ storage, limits: { fileSize: 10 * 1024 * 1024 } });

router.route('/').post(authorize('ADMIN'), createOrder).get(authorize('ADMIN'), getOrders);

// '/my-orders' hamesha '/:id' se pehle rehna chahiye
router.get('/my-orders', authorize('CUSTOMER', 'DEALER', 'INSTALLER'), getMyOrders);

router.route('/:id')
  .get(authorize('ADMIN'), getOrderById)
  .delete(authorize('ADMIN'), deleteOrder);

router.use('/:id/feedback', orderFeedbackRouter);
router.patch('/:id/status', authorize('ADMIN', 'VENDOR', 'INSTALLER'), updateOrderStatus);
router.patch('/:id/assign', authorize('ADMIN'), assignInstaller);
router.post('/:id/certificate', authorize('ADMIN'), issueCertificate);
router.post('/:id/payments', authorize('ADMIN'), addPayment);
router.post('/:id/photos', authorize('INSTALLER', 'ADMIN'), upload.array('photos', 5), uploadInstallationPhotos);

export default router;