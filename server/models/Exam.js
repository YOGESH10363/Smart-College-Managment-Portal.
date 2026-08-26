import mongoose from 'mongoose';

const examSchema = new mongoose.Schema({
  title: { type: String, required: true },
  collegeId: { type: mongoose.Schema.Types.ObjectId, ref: 'College', index: true },
  examType: {
    type: String,
    enum: ['Internal Examination', 'Semester Examination', 'Final Examination', 'Practical Examination', 'ATKT Examination', 'Viva Examination'],
    required: true
  },
  subject: { type: String, required: true },
  course: { type: String, default: 'BSc IT' },
  semester: { type: String, default: 'Semester V' },
  date: { type: String, required: true },
  startTime: { type: String, default: '10:00 AM' },
  endTime: { type: String, default: '01:00 PM' },
  room: { type: String, required: true, default: 'Exam Hall 3' },
  status: { type: String, enum: ['Draft', 'Published'], default: 'Published' }
}, { timestamps: true });

export default mongoose.model('Exam', examSchema);
