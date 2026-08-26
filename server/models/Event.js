import mongoose from 'mongoose';

const eventSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  date: { type: String, required: true }, // Format: YYYY-MM-DD
  startTime: { type: String, default: '10:00 AM' },
  endTime: { type: String, default: '05:00 PM' },
  venue: { type: String, default: 'Main Academic Campus' },
  organizer: { type: String, default: 'College Administration' },
  category: {
    type: String,
    enum: [
      'Academic',
      'Internal Examination',
      'Semester Examination',
      'Practical Examination',
      'College Events',
      'Holiday',
      'Admission',
      'Assignment / Submission',
      'Fee Deadline',
      'Application Deadline',
      'Administrative',
      'Other'
    ],
    default: 'Academic'
  },
  priority: { type: String, enum: ['Low', 'Normal', 'High', 'Urgent'], default: 'Normal' },
  targetAudience: [{
    type: String,
    enum: ['All Users', 'student', 'teacher', 'librarian', 'office', 'exam_department', 'admin'],
    default: 'All Users'
  }],
  status: { type: String, enum: ['Draft', 'Published'], default: 'Published' },
  collegeId: { type: mongoose.Schema.Types.ObjectId, ref: 'College' },
  createdBy: { type: String, default: 'Admin' }
}, { timestamps: true });

export default mongoose.model('Event', eventSchema);
