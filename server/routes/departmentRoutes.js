import express from 'express';
import {
  getDepartments,
  createDepartment,
  updateDepartment,
  toggleDepartmentStatus,
  deleteDepartment
} from '../controllers/departmentController.js';

const router = express.Router();

router.get('/', getDepartments);
router.post('/', createDepartment);
router.put('/:id', updateDepartment);
router.patch('/:id/status', toggleDepartmentStatus);
router.delete('/:id', deleteDepartment);

export default router;
