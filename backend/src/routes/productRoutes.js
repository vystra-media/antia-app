import express from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { 
  createCategory, getCategories, createProduct, getProducts, deleteProduct, updateProduct 
} from '../controllers/productController.js';
import { protect, authorize } from '../middlewares/auth.js';

const router = express.Router();

// Multer Storage Configuration
const storage = multer.diskStorage({
  destination: function (req, file, cb) { cb(null, 'uploads/'); },
  filename: function (req, file, cb) { cb(null, `product-${Date.now()}${path.extname(file.originalname)}`); }
});

// Multer File Filter & Size Limit (150 KB)
const upload = multer({ 
  storage: storage,
  limits: { fileSize: 150 * 1024 },
  fileFilter: function (req, file, cb) {
    const filetypes = /jpeg|jpg|png|webp/;
    const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
    if (extname) return cb(null, true);
    cb(new Error('Only images are allowed!'));
  }
});

// Categories
router.route('/categories')
  .get(getCategories)
  .post(protect, authorize('ADMIN'), createCategory);

// Products (List & Create)
router.route('/products')
  .get(getProducts)
  .post(protect, authorize('ADMIN'), upload.single('image'), createProduct);

// Products (Update & Delete)
router.route('/products/:id')
  .put(protect, authorize('ADMIN'), upload.single('image'), updateProduct)
  .delete(protect, authorize('ADMIN'), deleteProduct);

export default router;