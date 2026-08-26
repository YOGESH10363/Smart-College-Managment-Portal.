import mongoose from 'mongoose';
import dotenv from 'dotenv';
import connectDB from '../config/db.js';
import College from '../models/College.js';
import User from '../models/User.js';
import Student from '../models/Student.js';
import Teacher from '../models/Teacher.js';
import Staff from '../models/Staff.js';
import Department from '../models/Department.js';
import Book from '../models/Book.js';
import Application from '../models/Application.js';
import Fee from '../models/Fee.js';
import Exam from '../models/Exam.js';
import Result from '../models/Result.js';
import Attendance from '../models/Attendance.js';

dotenv.config();

export const runCollegeTenancyMigration = async () => {
  try {
    console.log('🚀 Running Idempotent Multi-College Tenancy Data Migration...');

    // 1. Ensure Primary Test Tenant (N.B. Mehta Science College) exists
    let nbmCollege = await College.findOne({ collegeCode: 'NBM-PALGHAR-001' });
    if (!nbmCollege) {
      nbmCollege = new College({
        name: "Gokhale Education Society's N.B. Mehta (Valwada) Science College",
        shortName: "N.B. Mehta Science College",
        collegeCode: "NBM-PALGHAR-001",
        university: "University of Mumbai",
        district: "Palghar",
        city: "Bordi",
        taluka: "Dahanu",
        pincode: "401701",
        collegeType: "Science & Arts & Commerce",
        category: "Aided",
        website: "https://www.nbmvalvada.edu.in",
        logo: "/banner.png",
        isActive: true
      });
      await nbmCollege.save();
      console.log('✅ Created Primary College Record: N.B. Mehta (Valwada) Science College');
    }

    const primaryCollegeId = nbmCollege._id;

    // 2. Safely associate all unlinked Users with primaryCollegeId
    const userRes = await User.updateMany(
      { $or: [{ collegeId: { $exists: false } }, { collegeId: null }] },
      { $set: { collegeId: primaryCollegeId } }
    );

    // 3. Safely associate all unlinked Students
    const studentRes = await Student.updateMany(
      { $or: [{ collegeId: { $exists: false } }, { collegeId: null }] },
      { $set: { collegeId: primaryCollegeId } }
    );

    // 4. Safely associate all unlinked Teachers
    const teacherRes = await Teacher.updateMany(
      { $or: [{ collegeId: { $exists: false } }, { collegeId: null }] },
      { $set: { collegeId: primaryCollegeId } }
    );

    // 5. Safely associate all unlinked Staff
    const staffRes = await Staff.updateMany(
      { $or: [{ collegeId: { $exists: false } }, { collegeId: null }] },
      { $set: { collegeId: primaryCollegeId } }
    );

    // 6. Safely associate all unlinked Books, Applications, Fees, Exams, Results, Attendance, Departments
    await Department.updateMany({ $or: [{ collegeId: { $exists: false } }, { collegeId: null }] }, { $set: { collegeId: primaryCollegeId } });
    await Book.updateMany({ $or: [{ collegeId: { $exists: false } }, { collegeId: null }] }, { $set: { collegeId: primaryCollegeId } });
    await Application.updateMany({ $or: [{ collegeId: { $exists: false } }, { collegeId: null }] }, { $set: { collegeId: primaryCollegeId } });
    await Fee.updateMany({ $or: [{ collegeId: { $exists: false } }, { collegeId: null }] }, { $set: { collegeId: primaryCollegeId } });
    await Exam.updateMany({ $or: [{ collegeId: { $exists: false } }, { collegeId: null }] }, { $set: { collegeId: primaryCollegeId } });
    await Result.updateMany({ $or: [{ collegeId: { $exists: false } }, { collegeId: null }] }, { $set: { collegeId: primaryCollegeId } });
    await Attendance.updateMany({ $or: [{ collegeId: { $exists: false } }, { collegeId: null }] }, { $set: { collegeId: primaryCollegeId } });

    console.log(`✅ Tenancy Migration Complete!`);
    console.log(`   • Users Migrated: ${userRes.modifiedCount || 0}`);
    console.log(`   • Students Migrated: ${studentRes.modifiedCount || 0}`);
    console.log(`   • Teachers Migrated: ${teacherRes.modifiedCount || 0}`);
    console.log(`   • Staff Migrated: ${staffRes.modifiedCount || 0}`);
    console.log(`   • All existing database records remain 100% intact!`);
  } catch (error) {
    console.error('Error during college tenancy migration:', error);
  }
};

// If executed directly:
if (process.argv[1] && process.argv[1].endsWith('migrateCollegeTenancy.js')) {
  connectDB().then(async () => {
    await runCollegeTenancyMigration();
    process.exit(0);
  });
}
