import express from 'express';
import {
  getApplications,
  getStudentApplications,
  createApplication,
  updateApplicationStatus,
  requestRequiredDocuments,
  uploadOfficialDocument,
  resubmitApplication,
  getMahadbtSummaryAndList,
  getConcessionApplications,
  approveConcessionApplication
} from '../controllers/applicationController.js';
import upload from '../middleware/uploadMiddleware.js';
import { requireRole } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/', getApplications);
router.get('/all', getApplications);
router.get('/mahadbt', getMahadbtSummaryAndList);
router.get('/concession', getConcessionApplications);
router.get('/student/:rollNo', getStudentApplications);

router.post('/', upload.single('file'), createApplication);
router.put('/:id/status', requireRole(['office']), updateApplicationStatus);
router.put('/:id/request-documents', requireRole(['office']), requestRequiredDocuments);
router.post('/:id/request-documents', requireRole(['office']), requestRequiredDocuments);
router.put('/:id/concession-approve', requireRole(['office']), approveConcessionApplication);
router.post('/:id/concession-approve', requireRole(['office']), approveConcessionApplication);
router.post('/:id/document', upload.single('file'), requireRole(['office']), uploadOfficialDocument);
router.post('/:id/resubmit', upload.single('file'), resubmitApplication);

export default router;
