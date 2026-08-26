import mongoose from 'mongoose';

const subjectSchema = new mongoose.Schema({
  name: { type: String, required: true },
  collegeId: { type: mongoose.Schema.Types.ObjectId, ref: 'College', index: true },
  code: { type: String, required: true, index: true },
  course: { type: String, default: 'BSc IT' },
  semester: { type: String, default: 'Semester V' },
  department: { type: String, default: 'Information Technology' },
  assignedTeacher: { type: String, default: 'Prof. Anjali Patel' }
}, { timestamps: true });

export default mongoose.model('Subject', subjectSchema);
