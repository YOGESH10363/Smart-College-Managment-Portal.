import express from 'express';
import {
  getFees,
  getStudentFee,
  recordPayment,
  getOfficeFeeSummary,
  getAllPaymentHistory,
  getDailyCollectionReport
} from '../controllers/feeController.js';
import { requireRole } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/', getFees);
router.get('/summary', getOfficeFeeSummary);
router.get('/history', getAllPaymentHistory);
router.get('/daily-report', getDailyCollectionReport);
router.get('/student/:rollNo', getStudentFee);

// Support POST /pay, PUT /:id/pay, and POST /:id/pay for Office Staff payment recording
router.post('/pay', recordPayment);
router.put('/:id/pay', recordPayment);
router.post('/:id/pay', recordPayment);

export default router;
