import express from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { createFeedback, getAllFeedback } from '../controllers/feedbackController.js';
import { protect, authorize } from '../middlewares/auth.js';

const router = express.Router();

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const dir = 'uploads/feedback';
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    cb(null, dir);
  },
  filename: function (req, file, cb) {
    cb(null, `fb-${Date.now()}${path.extname(file.originalname)}`);
  }
});

// Yahan limit 10 kar di hai
const upload = multer({ storage: storage, limits: { fileSize: 50 * 1024 * 1024 } });

router.use(protect);
router.get('/', authorize('ADMIN'), getAllFeedback);

export const orderFeedbackRouter = express.Router({ mergeParams: true });
orderFeedbackRouter.post(
  '/', 
  authorize('CUSTOMER'), 
  upload.array('media', 10), // 10 files allowed
  createFeedback
);

export default router;