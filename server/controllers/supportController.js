import SupportTicket from '../models/SupportTicket.js';
import Notification from '../models/Notification.js';
import { extractCollegeId, getTenantFilter, verifyTenantAccess } from '../utils/tenantHelper.js';

export const createTicket = async (req, res) => {
  try {
    const { rollNo, studentName, category, title, description, collegeId: bodyCollegeId } = req.body;
    const targetCollegeId = bodyCollegeId || extractCollegeId(req);

    if (!rollNo || !category || !title || !description) {
      return res.status(400).json({ message: 'Category, Title, and Description are required' });
    }

    let assignedRole = 'admin';
    if (category === 'Academic Problem') assignedRole = 'teacher';
    else if (category === 'Library Problem') assignedRole = 'librarian';
    else if (category === 'Fee Problem') assignedRole = 'office';
    else if (category === 'Exam Problem') assignedRole = 'exam_department';

    const ticketId = `TCK-${Date.now().toString().slice(-6)}`;
    const newTicket = new SupportTicket({
      ticketId,
      collegeId: targetCollegeId,
      rollNo,
      studentName: studentName || 'Student',
      category,
      assignedRole,
      title,
      description,
      status: 'Open'
    });

    const saved = await newTicket.save();
    res.status(201).json(saved);
  } catch (error) {
    res.status(500).json({ message: 'Error creating support ticket', error: error.message });
  }
};

export const getRoleTickets = async (req, res) => {
  try {
    const filter = getTenantFilter(req);
    const list = await SupportTicket.find(filter).sort({ createdAt: -1 });
    res.json(list);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching tickets', error: error.message });
  }
};

export const respondTicket = async (req, res) => {
  try {
    const { response, status } = req.body;
    const ticket = await SupportTicket.findById(req.params.id);
    if (!ticket) {
      return res.status(404).json({ message: 'Ticket not found' });
    }
    if (!verifyTenantAccess(ticket, req, res)) return;

    if (response) ticket.response = response;
    if (status) ticket.status = status;
    await ticket.save();

    await Notification.create({
      recipientRollNo: ticket.rollNo,
      collegeId: ticket.collegeId,
      sender: ticket.assignedRole.toUpperCase(),
      senderRole: ticket.assignedRole,
      type: 'Support Ticket Update',
      title: `Support Ticket ${ticket.ticketId} Update`,
      message: `Your ticket regarding "${ticket.title}" was updated to status "${ticket.status}". Response: "${ticket.response || 'In progress'}"`,
      relatedModule: 'support'
    });

    res.json(ticket);
  } catch (error) {
    res.status(500).json({ message: 'Error responding to ticket', error: error.message });
  }
};
