import express from 'express';
import { 
  createComplaint, 
  getMyComplaints, 
  getAllComplaints, 
  updateComplaintStatus 
} from '../controllers/complaintController.js';
import { protect, authorize } from '../middlewares/auth.js';

const router = express.Router();

router.use(protect);

// Customer routes
router.post('/', authorize('CUSTOMER'), createComplaint);
router.get('/my-complaints', authorize('CUSTOMER'), getMyComplaints);

// Admin routes
router.get('/', authorize('ADMIN'), getAllComplaints);
router.patch('/:id/status', authorize('ADMIN'), updateComplaintStatus); // Naya Route add kiya

export default router;