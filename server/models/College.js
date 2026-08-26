import mongoose from 'mongoose';

const collegeSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true, index: true },
  shortName: { type: String, default: '' },
  collegeCode: { type: String, required: true, unique: true, index: true },
  university: { type: String, default: 'University of Mumbai' },
  district: { type: String, default: 'Palghar' },
  city: { type: String, default: 'Bordi' },
  taluka: { type: String, default: 'Dahanu' },
  pincode: { type: String, default: '401701' },
  collegeType: { type: String, default: 'Science & Arts & Commerce' }, // Science, Commerce, Arts, Engineering, Medical, Autonomous
  category: { type: String, default: 'Aided' }, // Aided, Unaided, Autonomous, Government
  website: { type: String, default: '' },
  logo: { type: String, default: '/banner.png' },
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

export default mongoose.model('College', collegeSchema);
