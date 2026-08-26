import mongoose from 'mongoose';

const teacherSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  collegeId: { type: mongoose.Schema.Types.ObjectId, ref: 'College', index: true },
  employeeId: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  dob: { type: String, default: '' },
  gender: { type: String, default: 'Female' },
  email: { type: String, default: '' },
  phone: { type: String, default: '' },
  address: { type: String, default: '' },
  city: { type: String, default: '' },
  state: { type: String, default: 'Maharashtra' },
  pincode: { type: String, default: '' },
  department: { type: String, default: 'Information Technology & Computer Science' },
  designation: { type: String, default: 'Assistant Professor' },
  subject: { type: String, default: 'Advanced Web Development' },
  staffType: { type: String, enum: ['teaching', 'non-teaching'], default: 'teaching' },
  qualification: { type: String, default: 'M.Sc. IT' },
  specialization: { type: String, default: 'Full Stack Software Development' },
  experience: { type: String, default: '5 Years' },
  joiningDate: { type: String, default: '2021-06-15' },
  employmentType: { type: String, enum: ['Permanent', 'Contract', 'Visiting Faculty'], default: 'Permanent' },
  profilePhoto: { type: String, default: '' }
}, { timestamps: true });

export default mongoose.model('Teacher', teacherSchema);
