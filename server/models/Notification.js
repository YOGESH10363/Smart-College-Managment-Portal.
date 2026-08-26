import mongoose from 'mongoose';

const notificationSchema = new mongoose.Schema({
  recipientRollNo: { type: String, required: true }, // e.g. 'IT-101' or 'ALL'
  collegeId: { type: mongoose.Schema.Types.ObjectId, ref: 'College', index: true },
  sender: { type: String, required: true },
  senderRole: { type: String, required: true },
  type: { type: String, required: true },
  title: { type: String, required: true },
  message: { type: String, required: true },
  relatedModule: { type: String, default: '' },
  isRead: { type: Boolean, default: false }
}, { timestamps: true });

export default mongoose.model('Notification', notificationSchema);
