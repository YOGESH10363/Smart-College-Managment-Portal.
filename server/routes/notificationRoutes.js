import express from 'express';
import {
  getStudentNotifications,
  markNotificationRead
} from '../controllers/notificationController.js';

const router = express.Router();

router.get('/student/:rollNo', getStudentNotifications);
router.put('/:id/read', markNotificationRead);

export default router;
