import mongoose from 'mongoose';

const feedbackSchema = new mongoose.Schema({
  studentId: { type: String, default: 'Anonymous' },
  collegeId: { type: mongoose.Schema.Types.ObjectId, ref: 'College', index: true },
  studentName: { type: String, default: 'Student' },
  message: { type: String, required: true }
}, { timestamps: true });

export default mongoose.model('Feedback', feedbackSchema);
