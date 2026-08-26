import express from 'express';
import {
  getUsers,
  createUser,
  updateUser,
  toggleUserStatus,
  resetPassword,
  deleteUser
} from '../controllers/userController.js';
import { checkRole } from '../middleware/authMiddleware.js';

const router = express.Router();

// Only Executive Admin can manage users
router.get('/', checkRole(['admin']), getUsers);
router.post('/', checkRole(['admin']), createUser);
router.put('/:id', checkRole(['admin']), updateUser);
router.put('/:id/status', checkRole(['admin']), toggleUserStatus);
router.put('/:id/reset-password', checkRole(['admin']), resetPassword);
router.delete('/:id', checkRole(['admin']), deleteUser);

export default router;
