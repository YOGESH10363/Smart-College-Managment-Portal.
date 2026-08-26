import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  username: { type: String, required: true },
  passwordHash: { type: String, required: true },
  role: {
    type: String,
    enum: ['student', 'teacher', 'librarian', 'office', 'exam_department', 'admin'],
    required: true
  },
  collegeId: { type: mongoose.Schema.Types.ObjectId, ref: 'College', required: true, index: true },
  status: {
    type: String,
    enum: ['active', 'inactive'],
    default: 'active'
  },
  email: { type: String, default: '' },
  phone: { type: String, default: '' },
  department: { type: String, default: 'Information Technology & Computer Science' },
  staffType: { type: String, enum: ['teaching', 'non-teaching'], default: 'teaching' },
  rollNo: { type: String, default: '' },
  employeeId: { type: String, default: '' }
}, { timestamps: true });

userSchema.index({ collegeId: 1, username: 1 }, { unique: true });

export default mongoose.model('User', userSchema);
