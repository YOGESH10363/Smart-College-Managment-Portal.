import express from 'express';
import {
  getBooks,
  createBook,
  updateBook,
  deleteBook
} from '../controllers/bookController.js';
import { checkRole } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/', getBooks);
router.post('/', checkRole(['librarian', 'admin']), createBook);
router.put('/:id', checkRole(['librarian', 'admin']), updateBook);
router.delete('/:id', checkRole(['librarian', 'admin']), deleteBook);

export default router;
