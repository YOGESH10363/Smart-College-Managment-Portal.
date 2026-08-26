import mongoose from 'mongoose';

const assignmentSubmissionSchema = new mongoose.Schema({
  assignmentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Assignment', required: true },
  collegeId: { type: mongoose.Schema.Types.ObjectId, ref: 'College', index: true },
  assignmentTitle: { type: String, required: true },
  rollNo: { type: String, required: true },
  studentName: { type: String, required: true },
  teacherName: { type: String, required: true },
  submissionText: { type: String, required: true },
  submittedAt: { type: String, default: () => new Date().toISOString().split('T')[0] },
  marks: { type: Number, default: 0 },
  feedback: { type: String, default: '' },
  status: { type: String, enum: ['Submitted', 'Evaluated'], default: 'Submitted' },

  // Solution Attachment File Metadata
  originalFileName: { type: String, default: '' },
  storedFileName: { type: String, default: '' },
  filePath: { type: String, default: '' },
  fileUrl: { type: String, default: '' },
  fileType: { type: String, default: '' },
  fileSize: { type: Number, default: 0 }
}, { timestamps: true });

export default mongoose.model('AssignmentSubmission', assignmentSubmissionSchema);
