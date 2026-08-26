import mongoose from 'mongoose';

const paymentHistorySchema = new mongoose.Schema({
  receiptNumber: { type: String, required: true },
  amount: { type: Number, required: true },
  paymentMethod: { type: String, enum: ['Cash', 'UPI', 'Bank Transfer', 'Cheque', 'Online'], default: 'UPI' },
  transactionId: { type: String, default: '' },
  paymentDate: { type: Date, default: Date.now },
  remarks: { type: String, default: '' },
  recordedBy: { type: String, default: 'Office Staff' }
}, { timestamps: true });

const feeSchema = new mongoose.Schema({
  rollNo: { type: String, required: true },
  collegeId: { type: mongoose.Schema.Types.ObjectId, ref: 'College', index: true },
  studentName: { type: String, required: true },
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'Student' },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  course: { type: String, required: true, default: 'BSc IT' },
  semester: { type: String, required: true, default: 'Semester V' },
  totalFees: { type: Number, required: true, default: 25000 },
  paidAmount: { type: Number, required: true, default: 0 },
  pendingAmount: { type: Number, required: true, default: 25000 },
  paymentStatus: { type: String, enum: ['Paid', 'Partial', 'Pending', 'Overdue'], default: 'Pending' },
  receiptNumber: { type: String, default: '' },
  lastPaymentDate: { type: Date, default: Date.now },
  lastPaymentAmount: { type: Number, default: 0 },
  lastPaymentMethod: { type: String, default: 'UPI' },
  lastTransactionId: { type: String, default: '' },
  lastRemarks: { type: String, default: '' },
  paymentHistory: [paymentHistorySchema]
}, { timestamps: true });

export default mongoose.model('Fee', feeSchema);
