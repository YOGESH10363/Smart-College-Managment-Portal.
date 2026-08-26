import mongoose from 'mongoose';

const departmentSchema = new mongoose.Schema({
  name: { type: String, required: true, index: true },
  code: { type: String, required: true, index: true },
  collegeId: { type: mongoose.Schema.Types.ObjectId, ref: 'College', index: true },
  hod: { type: String, default: 'Head of Department' },
  hodContact: { type: String, default: '' },
  contactEmail: { type: String, default: '' },
  contactNumber: { type: String, default: '' },
  coursesOffered: { type: [String], default: [] },
  status: { type: String, enum: ['active', 'inactive'], default: 'active' },
  description: { type: String, default: '' }
}, { timestamps: true });

departmentSchema.index({ collegeId: 1, name: 1 }, { unique: true, sparse: true });
departmentSchema.index({ collegeId: 1, code: 1 }, { unique: true, sparse: true });

export default mongoose.model('Department', departmentSchema);
