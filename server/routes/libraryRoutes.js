import express from 'express';
import {
  getTransactions,
  getStudentTransactions,
  issueBook,
  returnBook
} from '../controllers/libraryController.js';

const router = express.Router();

router.get('/transactions', getTransactions);
router.get('/student/:rollNo', getStudentTransactions);
router.post('/issue', issueBook);
router.put('/return/:id', returnBook);

export default router;
