import mongoose from 'mongoose';

const studentSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  collegeId: { type: mongoose.Schema.Types.ObjectId, ref: 'College', index: true },
  studentId: { type: String, required: true, unique: true },
  rollNo: { type: String, required: true, unique: true },
  admissionNumber: { type: String, default: '' },
  name: { type: String, required: true },
  dob: { type: String, default: '' },
  gender: { type: String, default: 'Male' },
  email: { type: String, default: '' },
  phone: { type: String, default: '' },
  address: { type: String, default: '' },
  city: { type: String, default: '' },
  state: { type: String, default: 'Maharashtra' },
  pincode: { type: String, default: '' },
  parentName: { type: String, default: '' },
  parentContact: { type: String, default: '' },
  department: { type: String, default: 'Information Technology' },
  course: { type: String, default: 'BSc IT' },
  semester: { type: String, default: 'Semester V' },
  division: { type: String, default: 'A' },
  academicYear: { type: String, default: '2026-2027' },
  admissionYear: { type: String, default: '2024' },
  profilePhoto: { type: String, default: '' }
}, { timestamps: true });

export default mongoose.model('Student', studentSchema);
