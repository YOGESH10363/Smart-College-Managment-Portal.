import express from 'express';
import {
  createTicket,
  getRoleTickets,
  respondTicket
} from '../controllers/supportController.js';

const router = express.Router();

router.post('/', createTicket);
router.get('/', getRoleTickets);
router.put('/:id/respond', respondTicket);

export default router;
