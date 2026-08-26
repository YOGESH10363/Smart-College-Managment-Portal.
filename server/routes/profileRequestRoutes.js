import express from 'express';
import {
  requestFieldChange,
  getProfileRequests,
  approveProfileRequest
} from '../controllers/profileRequestController.js';

const router = express.Router();

router.post('/request-change', requestFieldChange);
router.get('/requests', getProfileRequests);
router.put('/requests/:id/approve', approveProfileRequest);

export default router;
