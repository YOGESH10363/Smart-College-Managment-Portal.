import mongoose from 'mongoose';

const profileChangeRequestSchema = new mongoose.Schema({
  rollNo: { type: String, required: true },
  collegeId: { type: mongoose.Schema.Types.ObjectId, ref: 'College', index: true },
  studentName: { type: String, required: true },
  fieldName: { type: String, required: true },
  oldValue: { type: String, required: true },
  newValue: { type: String, required: true },
  reason: { type: String, required: true },
  status: { type: String, enum: ['Pending', 'Approved', 'Rejected'], default: 'Pending' }
}, { timestamps: true });

export default mongoose.model('ProfileChangeRequest', profileChangeRequestSchema);
