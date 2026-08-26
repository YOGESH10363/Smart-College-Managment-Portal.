import express from 'express';
import { getNotes, createNote, deleteNote } from '../controllers/noteController.js';
import upload from '../middleware/uploadMiddleware.js';

const router = express.Router();

router.get('/', getNotes);
router.post('/', upload.single('file'), createNote);
router.delete('/:id', deleteNote);

export default router;
