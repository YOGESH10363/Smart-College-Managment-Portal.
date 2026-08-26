import express from 'express';
import { getContacts, getHODContacts, getMyHODContact } from '../controllers/contactController.js';

const router = express.Router();

router.get('/', getContacts);
router.get('/hods', getHODContacts);
router.get('/my-hod', getMyHODContact);

export default router;
