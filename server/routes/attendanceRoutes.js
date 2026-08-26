import express from 'express';
import {
  getAttendance,
  markAttendance,
  getStudentAttendance
} from '../controllers/attendanceController.js';

const router = express.Router();

router.get('/', getAttendance);
router.post('/', markAttendance);
router.get('/student/:rollNo', getStudentAttendance);

export default router;
