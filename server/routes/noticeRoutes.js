import express from 'express';
import {
  getNotices,
  getNoticeById,
  createNotice,
  updateNotice,
  toggleNoticeStatus,
  deleteNotice
} from '../controllers/noticeController.js';
import upload from '../middleware/uploadMiddleware.js';

const router = express.Router();

router.get('/', getNotices);
router.get('/:id', getNoticeById);
router.post('/', upload.single('file'), createNotice);
router.put('/:id', upload.single('file'), updateNotice);
router.patch('/:id/status', toggleNoticeStatus);
router.delete('/:id', deleteNotice);

export default router;
