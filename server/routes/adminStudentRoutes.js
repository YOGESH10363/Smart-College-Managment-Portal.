import express from 'express';
import {
  createStudent,
  getStudents,
  updateStudent
} from '../controllers/adminStudentController.js';
import { checkRole } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/', checkRole(['admin']), createStudent);
router.get('/', checkRole(['admin', 'teacher']), getStudents);
router.put('/:id', checkRole(['admin']), updateStudent);

export default router;
