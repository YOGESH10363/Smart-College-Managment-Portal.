import express from 'express';
import { getResults, createResult, getStudentResults, updateResultStatus } from '../controllers/resultController.js';
import upload from '../middleware/uploadMiddleware.js';
import { requireRole } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/', getResults);
router.post('/', upload.single('file'), createResult);
router.get('/student/:rollNo', getStudentResults);
router.put('/:id/status', requireRole(['exam_department']), updateResultStatus);

export default router;
