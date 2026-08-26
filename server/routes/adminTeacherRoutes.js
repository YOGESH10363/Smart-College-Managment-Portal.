import express from 'express';
import {
  createTeacher,
  getTeachers,
  updateTeacher
} from '../controllers/adminTeacherController.js';
import { checkRole } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/', checkRole(['admin']), createTeacher);
router.get('/', checkRole(['admin']), getTeachers);
router.put('/:id', checkRole(['admin']), updateTeacher);

export default router;
