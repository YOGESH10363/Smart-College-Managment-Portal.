import express from 'express';
import { getAssignments, createAssignment, deleteAssignment } from '../controllers/assignmentController.js';
import upload from '../middleware/uploadMiddleware.js';

const router = express.Router();

router.get('/', getAssignments);
router.post('/', upload.single('file'), createAssignment);
router.delete('/:id', deleteAssignment);

export default router;
