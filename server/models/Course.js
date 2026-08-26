import mongoose from 'mongoose';

const courseSchema = new mongoose.Schema({
  name: { type: String, required: true },
  collegeId: { type: mongoose.Schema.Types.ObjectId, ref: 'College', index: true },
  code: { type: String, required: true, index: true },
  department: { type: String, required: true },
  durationYears: { type: Number, default: 3 },
  totalSemesters: { type: Number, default: 6 },
  description: { type: String, default: '' }
}, { timestamps: true });

export default mongoose.model('Course', courseSchema);
