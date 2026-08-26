import mongoose from 'mongoose';

const bookSchema = new mongoose.Schema({
  bookId: { type: String, required: true, index: true },
  collegeId: { type: mongoose.Schema.Types.ObjectId, ref: 'College', index: true },
  isbn: { type: String, required: true },
  title: { type: String, required: true },
  author: { type: String, required: true },
  publisher: { type: String, default: 'Standard Academic Press' },
  category: { type: String, required: true, default: 'Computer Science' },
  department: { type: String, default: 'Information Technology' },
  subject: { type: String, default: 'General Academic' },
  edition: { type: String, default: '1st Edition' },
  publicationYear: { type: Number, default: 2022 },
  bookLanguage: { type: String, enum: ['English', 'Marathi', 'Hindi'], default: 'English' },
  bookType: {
    type: String,
    enum: ['Textbook', 'Reference Book', 'Practical Book', 'Lab Manual', 'Competitive Exam', 'Handbook', 'General Reading'],
    default: 'Textbook'
  },
  shelf: { type: String, default: 'CS-A' },
  rack: { type: String, default: 'R01' },
  shelfNumber: { type: String, default: 'A-101' },
  quantity: { type: Number, required: true, default: 5 },
  totalQuantity: { type: Number, default: 5 },
  availableQuantity: { type: Number, required: true, default: 5 },
  status: { type: String, enum: ['active', 'archived'], default: 'active' }
}, { timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } });

bookSchema.virtual('language').get(function () {
  return this.bookLanguage || 'English';
});

bookSchema.index({ collegeId: 1, bookId: 1 }, { unique: true, sparse: true });
bookSchema.index({ collegeId: 1, department: 1, category: 1 });

export default mongoose.model('Book', bookSchema);
