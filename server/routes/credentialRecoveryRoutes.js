import express from 'express';
import {
  forgotUsername,
  forgotPassword,
  getRecoveryRequests,
  approveRecoveryRequest,
  changePassword
} from '../controllers/credentialRecoveryController.js';
import { checkRole } from '../middleware/authMiddleware.js';

const router = express.Router();

// Public recovery endpoints
router.post('/forgot-username', forgotUsername);
router.post('/forgot-password', forgotPassword);
router.post('/change-password', changePassword);

// Admin recovery management endpoints
router.get('/credential-recovery', checkRole(['admin']), getRecoveryRequests);
router.put('/credential-recovery/:id/approve', checkRole(['admin']), approveRecoveryRequest);

export default router;
