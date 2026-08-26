import mongoose from 'mongoose';

const supportTicketSchema = new mongoose.Schema({
  ticketId: { type: String, required: true, unique: true },
  collegeId: { type: mongoose.Schema.Types.ObjectId, ref: 'College', index: true },
  rollNo: { type: String, required: true },
  studentName: { type: String, required: true },
  category: {
    type: String,
    enum: ['Academic Problem', 'Library Problem', 'Fee Problem', 'Exam Problem', 'Technical Problem', 'General Problem'],
    required: true
  },
  assignedRole: {
    type: String,
    enum: ['teacher', 'librarian', 'office', 'exam_department', 'admin'],
    required: true
  },
  title: { type: String, required: true },
  description: { type: String, required: true },
  response: { type: String, default: '' },
  status: { type: String, enum: ['Open', 'Assigned', 'In Progress', 'Resolved', 'Closed'], default: 'Open' }
}, { timestamps: true });

export default mongoose.model('SupportTicket', supportTicketSchema);
