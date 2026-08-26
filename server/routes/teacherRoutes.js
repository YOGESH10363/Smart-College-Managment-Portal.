import express from 'express';
import {
  getTeacherMe,
  getTeacherDashboard,
  getTeachers,
  getTeacherById,
  createTeacher,
  updateTeacher,
  deleteTeacher
} from '../controllers/teacherController.js';

const router = express.Router();

// User Specific Endpoints
router.get('/me', getTeacherMe);
router.get('/dashboard', getTeacherDashboard);

// Standard CRUD Endpoints
router.get('/', getTeachers);
router.get('/:id', getTeacherById);
router.post('/', createTeacher);
router.put('/:id', updateTeacher);
router.delete('/:id', deleteTeacher);

export default router;
