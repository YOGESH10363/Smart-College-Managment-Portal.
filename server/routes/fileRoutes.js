import express from 'express';
import { getFile } from '../controllers/fileController.js';

const router = express.Router();

// GET /api/files/:category/:filename
router.get('/:category/:filename', getFile);

export default router;
