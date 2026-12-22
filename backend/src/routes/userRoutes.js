import express from 'express';
import { createUser, getUsers, updateDealerKyc, updateUser, deleteUser } from '../controllers/userController.js';
import { protect, authorize } from '../middlewares/auth.js';

const router = express.Router();
router.use(protect);
router.use(authorize('ADMIN'));

router.route('/').post(createUser).get(getUsers);
router.route('/:id').patch(updateUser).delete(deleteUser);
router.patch('/:id/kyc', updateDealerKyc); // Naya endpoint

export default router;