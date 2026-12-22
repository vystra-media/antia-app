import express from 'express';
import multer from 'multer';
import { v2 as cloudinary } from 'cloudinary';
import { CloudinaryStorage } from 'multer-storage-cloudinary';
import { createFeedback, getAllFeedback } from '../controllers/feedbackController.js';
import { protect, authorize } from '../middlewares/auth.js';

const router = express.Router();

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

// 'auto' se photo aur video dono Cloudinary par jaate hain
const storage = new CloudinaryStorage({
  cloudinary,
  params: { folder: 'antia_feedback', resource_type: 'auto', allowed_formats: ['jpg', 'jpeg', 'png', 'webp', 'mp4', 'mov', 'webm'] }
});
const upload = multer({ storage, limits: { fileSize: 50 * 1024 * 1024 } });

router.use(protect);
router.get('/', authorize('ADMIN'), getAllFeedback);

export const orderFeedbackRouter = express.Router({ mergeParams: true });
orderFeedbackRouter.post(
  '/', 
  authorize('CUSTOMER'), 
  upload.array('media', 5),
  createFeedback
);

export default router;