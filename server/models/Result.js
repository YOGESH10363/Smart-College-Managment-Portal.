import mongoose from 'mongoose';

const resultSchema = new mongoose.Schema({
  rollNo: { type: String, required: true },
  collegeId: { type: mongoose.Schema.Types.ObjectId, ref: 'College', index: true },
  studentName: { type: String, required: true },
  subject: { type: String, required: true },
  examType: { type: String, required: true },
  marks: { type: Number, required: true },
  totalMarks: { type: Number, default: 100 },
  percentage: { type: Number },
  grade: { type: String },
  status: {
    type: String,
    enum: ['Draft', 'Submitted', 'Under Review', 'Published', 'Rejected'],
    default: 'Submitted'
  },
  enteredBy: { type: String, default: 'Prof. Faculty' },
  teacher: { type: mongoose.Schema.Types.ObjectId, ref: 'Teacher' },

  // Result Marksheet PDF Metadata
  originalFileName: { type: String, default: '' },
  storedFileName: { type: String, default: '' },
  filePath: { type: String, default: '' },
  fileUrl: { type: String, default: '' },
  fileType: { type: String, default: '' },
  fileSize: { type: Number, default: 0 }
}, { timestamps: true });

export default mongoose.model('Result', resultSchema);
