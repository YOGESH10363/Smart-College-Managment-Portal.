import mongoose from 'mongoose';

const attendanceSchema = new mongoose.Schema({
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'Student' },
  teacher: { type: mongoose.Schema.Types.ObjectId, ref: 'Teacher' },
  collegeId: { type: mongoose.Schema.Types.ObjectId, ref: 'College', index: true },
  rollNo: { type: String, required: true },
  studentName: { type: String, required: true },
  subject: { type: String, required: true },
  department: { type: String, default: 'Information Technology' },
  course: { type: String, default: 'BSc IT' },
  semester: { type: String, default: 'Semester V' },
  division: { type: String, default: 'A' },
  date: { type: String, required: true },
  status: { type: String, enum: ['Present', 'Absent'], required: true }
}, { timestamps: true });

// Prevent duplicate attendance entries for same college, student, subject, and date
attendanceSchema.index({ collegeId: 1, rollNo: 1, subject: 1, date: 1 }, { unique: true, sparse: true });

export default mongoose.model('Attendance', attendanceSchema);
