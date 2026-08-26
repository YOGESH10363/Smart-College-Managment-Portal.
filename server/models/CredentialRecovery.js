import mongoose from 'mongoose';

const credentialRecoverySchema = new mongoose.Schema({
  requestId: { type: String, required: true, unique: true },
  collegeId: { type: mongoose.Schema.Types.ObjectId, ref: 'College', index: true },
  rollNo: { type: String, default: '' },
  employeeId: { type: String, default: '' },
  username: { type: String, default: '' },
  email: { type: String, required: true },
  role: { type: String, enum: ['student', 'teacher', 'librarian', 'office', 'exam_department', 'admin'], required: true },
  requestType: { type: String, enum: ['Forgot Password', 'Forgot Username'], required: true },
  status: { type: String, enum: ['Pending', 'Approved', 'Rejected', 'Completed'], default: 'Pending' },
  response: { type: String, default: '' }
}, { timestamps: true });

export default mongoose.model('CredentialRecovery', credentialRecoverySchema);
