import express from 'express';
import { 
  createEnquiry, getAllEnquiries, getMyEnquiries, deleteEnquiry, 
  replyToEnquiry, replyToEnquiryByCustomer 
} from '../controllers/enquiryController.js';
import { protect, authorize } from '../middlewares/auth.js';

const router = express.Router();
router.use(protect);

router.post('/', authorize('CUSTOMER'), createEnquiry);
router.get('/my-enquiries', authorize('CUSTOMER'), getMyEnquiries);
router.post('/:id/reply-customer', authorize('CUSTOMER'), replyToEnquiryByCustomer);

router.get('/', authorize('ADMIN'), getAllEnquiries);
router.delete('/:id', authorize('ADMIN'), deleteEnquiry);
router.post('/:id/reply', authorize('ADMIN'), replyToEnquiry);

export default router;