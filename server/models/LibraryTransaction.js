import mongoose from 'mongoose';

const libraryTransactionSchema = new mongoose.Schema({
  rollNo: { type: String, required: true },
  collegeId: { type: mongoose.Schema.Types.ObjectId, ref: 'College', index: true },
  studentName: { type: String, required: true },
  bookId: { type: String, required: true },
  bookTitle: { type: String, required: true },
  issueDate: { type: String, required: true },
  dueDate: { type: String, required: true },
  returnDate: { type: String, default: '' },
  renewalCount: { type: Number, default: 0 },
  status: { type: String, enum: ['Issued', 'Returned', 'Overdue', 'Renewed'], default: 'Issued' }
}, { timestamps: true });

export default mongoose.model('LibraryTransaction', libraryTransactionSchema);
