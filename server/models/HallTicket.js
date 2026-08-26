import mongoose from 'mongoose';

const hallTicketSchema = new mongoose.Schema({
  // References
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'Student' },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  collegeId: { type: mongoose.Schema.Types.ObjectId, ref: 'College' },

  // Student Details
  studentName: { type: String, required: true },
  studentId: { type: String, default: '' },
  rollNo: { type: String, required: true },
  prn: { type: String, default: '' },
  course: { type: String, default: 'BSc IT' },
  department: { type: String, default: 'Information Technology & Computer Science' },
  semester: { type: String, default: 'Semester V' },
  division: { type: String, default: 'A' },
  academicYear: { type: String, default: '2026-2027' },
  dob: { type: String, default: '' },
  email: { type: String, default: '' },
  phone: { type: String, default: '' },
  candidatePhoto: { type: String, default: '' },

  // Examination Details
  examType: {
    type: String,
    enum: ['Internal', 'Semester', 'Final', 'Practical', 'ATKT', 'Viva', 'Semester V Final Examination'],
    default: 'Semester'
  },
  examName: { type: String, default: 'B.Sc. IT Semester V Regular Examination' },
  examSession: { type: String, default: 'Winter 2026' },
  examStartDate: { type: String, default: '' },
  examEndDate: { type: String, default: '' },
  examCenter: { type: String, default: 'N.B. Mehta Science College, Bordi' },
  venue: { type: String, default: 'Main Academic Block, Hall 3' },
  roomNo: { type: String, default: 'Hall 3' },
  seatNo: { type: String, default: '' },
  reportingTime: { type: String, default: '09:30 AM' },
  collegeName: { type: String, default: "Gokhale Education Society's N.B. Mehta (Valwada) Science College" },

  // Subject Schedule Details
  schedule: [{
    code: { type: String, default: '' },
    subject: { type: String, required: true },
    date: { type: String, required: true },
    time: { type: String, required: true },
    room: { type: String, default: 'Hall 3' },
    paperType: { type: String, default: 'Theory' },
    maxMarks: { type: Number, default: 75 }
  }],

  // Status Workflow
  status: {
    type: String,
    enum: ['Draft', 'Generated', 'Published'],
    default: 'Published'
  }
}, { timestamps: true });

export default mongoose.model('HallTicket', hallTicketSchema);
