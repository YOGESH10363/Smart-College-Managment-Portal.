import express from 'express';
import {
  getStudentHallTicket,
  getAllHallTickets,
  getHallTicketById,
  generateHallTicket,
  batchGenerateHallTickets,
  updateHallTicket,
  togglePublishHallTicket,
  deleteHallTicket
} from '../controllers/hallTicketController.js';

const router = express.Router();

router.get('/student/:rollNo', getStudentHallTicket);
router.get('/', getAllHallTickets);
router.get('/:id', getHallTicketById);
router.post('/generate', generateHallTicket);
router.post('/generate-batch', batchGenerateHallTickets);
router.put('/:id', updateHallTicket);
router.patch('/:id/publish', togglePublishHallTicket);
router.delete('/:id', deleteHallTicket);

export default router;
