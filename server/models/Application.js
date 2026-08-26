import mongoose from 'mongoose';

const applicationSchema = new mongoose.Schema({
  applicationId: { type: String, required: true, unique: true },
  collegeId: { type: mongoose.Schema.Types.ObjectId, ref: 'College', index: true },
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'Student' },
  rollNo: { type: String, required: true },
  studentName: { type: String, required: true },
  course: { type: String, default: 'BSc IT' },
  department: { type: String, default: 'Information Technology' },
  semester: { type: String, default: 'Semester V' },
  academicYear: { type: String, default: '2026-2027' },
  applicationType: { type: String, required: true },
  recipientRole: {
    type: String,
    enum: ['teacher', 'office', 'librarian', 'exam_department', 'admin'],
    default: 'office'
  },
  recipientUser: { type: String, default: 'General Office' },
  subject: { type: String, required: true },
  description: { type: String, required: true },
  requiredDate: { type: String, required: true },
  priority: { type: String, enum: ['Low', 'Normal', 'High', 'Urgent'], default: 'Normal' },
  status: {
    type: String,
    enum: ['Pending', 'Submitted', 'In Progress', 'Under Verification', 'Correction Required', 'Documents Required', 'Verified', 'Forwarded', 'Approved', 'Rejected', 'Completed'],
    default: 'Pending'
  },
  processedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  processedByName: { type: String, default: '' },
  officeComment: { type: String, default: '' },
  correctionReason: { type: String, default: '' },
  requiredDocumentsList: { type: String, default: '' },
  documentRequestRemarks: { type: String, default: '' },
  documentRequestedAt: { type: Date },
  response: { type: String, default: '' },
  remarks: { type: String, default: '' },

  // Module 1: MAHADBT Scholarship Details
  mahadbtDetails: {
    scholarshipType: { type: String, default: 'Post-Matric Scholarship' },
    category: { type: String, default: 'OPEN' },
    appRefNo: { type: String, default: '' },
    annualIncome: { type: Number, default: 0 },
    missingDocuments: [{ type: String }]
  },

  // Module 2: Transport Concession Details
  concessionDetails: {
    transportType: { type: String, enum: ['Bus', 'Railway', 'None'], default: 'None' },
    fromStation: { type: String, default: '' },
    toStation: { type: String, default: '' },
    passClass: { type: String, default: 'Second Class' },
    routeDepot: { type: String, default: '' },
    fromDate: { type: String, default: '' },
    toDate: { type: String, default: '' },
    concessionLetterNo: { type: String, default: '' },
    issueDate: { type: Date },
    validUntil: { type: Date }
  },

  // Timeline History Log
  history: [
    {
      action: { type: String, required: true },
      performedBy: { type: String, required: true },
      role: { type: String, required: true },
      comment: { type: String, default: '' },
      timestamp: { type: Date, default: Date.now }
    }
  ],

  // Student Supporting Document Attachment
  studentAttachment: {
    originalName: { type: String, default: '' },
    storedName: { type: String, default: '' },
    fileUrl: { type: String, default: '' },
    mimeType: { type: String, default: '' },
    fileSize: { type: Number, default: 0 }
  },

  // Office Issued Official Certificate Document
  officialDocument: {
    documentType: { type: String, default: '' },
    originalName: { type: String, default: '' },
    storedName: { type: String, default: '' },
    fileUrl: { type: String, default: '' },
    mimeType: { type: String, default: '' },
    fileSize: { type: Number, default: 0 },
    issuedBy: { type: String, default: '' },
    issuedAt: { type: Date }
  }
}, { timestamps: true });

export default mongoose.model('Application', applicationSchema);
