import mongoose from 'mongoose';

const timetableSchema = new mongoose.Schema({
  day: { type: String, required: true },
  collegeId: { type: mongoose.Schema.Types.ObjectId, ref: 'College', index: true },
  subject: { type: String, required: true },
  time: { type: String, required: true },
  division: { type: String, default: 'BSc IT - Div A' },
  faculty: { type: String, default: 'Dept. of IT' }
}, { timestamps: true });

export default mongoose.model('Timetable', timetableSchema);
