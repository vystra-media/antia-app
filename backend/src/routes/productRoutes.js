import express from 'express';
import multer from 'multer';
import { v2 as cloudinary } from 'cloudinary';
import { CloudinaryStorage } from 'multer-storage-cloudinary';
import { createCategory, getCategories, createProduct, getProducts, deleteProduct, updateProduct } from '../controllers/productController.js';
import { protect, authorize } from '../middlewares/auth.js';

const router = express.Router();

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

const storage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: {
    folder: 'antia_products',
    allowed_formats: ['jpg', 'png', 'jpeg', 'webp'],
  }
});

const upload = multer({ storage: storage, limits: { fileSize: 5 * 1024 * 1024 } });

// Upload fail ho to asli wajah frontend ko bhejo
const uploadImage = (req, res, next) => upload.single('image')(req, res, (error) => {
  if (error) {
    console.error('IMAGE UPLOAD ERROR:', error);
    return res.status(400).json({ message: `Image upload failed: ${error.message}` });
  }
  next();
});

router.route('/categories').get(getCategories).post(protect, authorize('ADMIN'), createCategory);

router.route('/products').get(getProducts).post(protect, authorize('ADMIN'), uploadImage, createProduct);

router.route('/products/:id')
  .put(protect, authorize('ADMIN'), uploadImage, updateProduct)
  .delete(protect, authorize('ADMIN'), deleteProduct);

export default router;