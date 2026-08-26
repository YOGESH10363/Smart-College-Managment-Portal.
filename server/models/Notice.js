import mongoose from 'mongoose';

const noticeSchema = new mongoose.Schema({
  title: { type: String, required: true },
  collegeId: { type: mongoose.Schema.Types.ObjectId, ref: 'College', index: true },
  content: { type: String, required: true },
  category: {
    type: String,
    enum: ['General', 'Academic', 'Examination', 'Library', 'Fees', 'Events', 'Urgent', 'Administrative'],
    default: 'General'
  },
  priority: {
    type: String,
    enum: ['Normal', 'Important', 'Urgent', 'High'],
    default: 'Normal'
  },
  status: {
    type: String,
    enum: ['Draft', 'Published', 'Expired'],
    default: 'Published'
  },
  targetAudience: {
    type: [String],
    default: ['All Users']
  },
  publishDate: { type: Date, default: Date.now },
  expiresAt: { type: Date, default: null },
  postedBy: { type: String, default: 'Admin Office' },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },

  // Legacy field support for backward compatibility
  department: { type: String, default: 'Information Technology & Computer Science' },
  course: { type: String, default: 'BSc IT' },
  semester: { type: String, default: 'Semester V' },
  teacher: { type: mongoose.Schema.Types.ObjectId, ref: 'Teacher' },

  // Attachment File Metadata
  originalFileName: { type: String, default: '' },
  storedFileName: { type: String, default: '' },
  filePath: { type: String, default: '' },
  fileUrl: { type: String, default: '' },
  fileType: { type: String, default: '' },
  fileSize: { type: Number, default: 0 }
}, { timestamps: true });

export default mongoose.model('Notice', noticeSchema);
