import express from 'express';
import { createUser, getUsers } from '../controllers/userController.js';
import { protect, authorize } from '../middlewares/auth.js';

const router = express.Router();

// Saari routes sirf Admin ke liye hain
router.use(protect);
router.use(authorize('ADMIN'));

router.route('/')
  .post(createUser)
  .get(getUsers);

export default router;