import express from 'express';
import {
  getStudentMe,
  getStudentDashboard,
  getStudents,
  getStudentById,
  createStudent,
  updateStudent,
  deleteStudent
} from '../controllers/studentController.js';

const router = express.Router();

// User Specific Endpoints
router.get('/me', getStudentMe);
router.get('/dashboard', getStudentDashboard);

// Standard CRUD Endpoints
router.get('/', getStudents);
router.get('/:id', getStudentById);
router.post('/', createStudent);
router.put('/:id', updateStudent);
router.delete('/:id', deleteStudent);

export default router;
