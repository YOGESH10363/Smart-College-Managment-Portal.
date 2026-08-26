import express from 'express';
import { submitAssignment, getTeacherSubmissions, evaluateSubmission } from '../controllers/assignmentSubmissionController.js';
import upload from '../middleware/uploadMiddleware.js';

const router = express.Router();

router.post('/', upload.single('file'), submitAssignment);
router.get('/', getTeacherSubmissions);
router.put('/:id/evaluate', evaluateSubmission);

export default router;
