import mongoose from 'mongoose';

const assignmentSchema = new mongoose.Schema({
  title: { type: String, required: true },
  collegeId: { type: mongoose.Schema.Types.ObjectId, ref: 'College', index: true },
  description: { type: String, required: true },
  dueDate: { type: String, required: true },
  subject: { type: String, required: true },
  department: { type: String, default: 'Information Technology' },
  course: { type: String, default: 'BSc IT' },
  semester: { type: String, default: 'Semester V' },
  createdBy: { type: String, default: 'Prof. Faculty' },
  teacher: { type: mongoose.Schema.Types.ObjectId, ref: 'Teacher' },

  // Attachment File Metadata
  originalFileName: { type: String, default: '' },
  storedFileName: { type: String, default: '' },
  filePath: { type: String, default: '' },
  fileUrl: { type: String, default: '' },
  fileType: { type: String, default: '' },
  fileSize: { type: Number, default: 0 }
}, { timestamps: true });

export default mongoose.model('Assignment', assignmentSchema);
