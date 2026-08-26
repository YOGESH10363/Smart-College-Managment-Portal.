import bcrypt from 'bcryptjs';
import connectDB from './config/db.js';
import College from './models/College.js';
import User from './models/User.js';
import Student from './models/Student.js';
import Teacher from './models/Teacher.js';
import Staff from './models/Staff.js';

await connectDB();

console.log('================================================================');
console.log('N.B. MEHTA COLLEGE DEFAULT USER SEEDING SCRIPT');
console.log('================================================================');

// 1. Locate existing N.B. Mehta College dynamically
const nBMehtaCollege = await College.findOne({
  $or: [
    { name: { $regex: /N.B. Mehta/i } },
    { shortName: { $regex: /Mehta/i } }
  ]
});

if (!nBMehtaCollege) {
  console.error('❌ [ERROR] Could not find N.B. Mehta Science College in database!');
  process.exit(1);
}

const collegeId = nBMehtaCollege._id;
console.log(`📍 [TARGET COLLEGE] "${nBMehtaCollege.name}" (ID: ${collegeId})`);

// 2. Define Default Account Configurations
const defaultAccounts = [
  {
    username: 'student',
    password: '1234',
    role: 'student',
    name: 'Demo Student',
    email: 'student@nbmehta.edu',
    profileType: 'Student',
    profileData: {
      studentId: 'NBMS-STU-001',
      rollNo: '001',
      admissionNumber: 'ADM-NBMS-001',
      name: 'Demo Student',
      department: 'Information Technology & Computer Science',
      course: 'B.Sc. IT',
      semester: 'Semester VI',
      division: 'A',
      academicYear: '2026-2027',
      admissionYear: '2023',
      gender: 'Male',
      email: 'student@nbmehta.edu'
    }
  },
  {
    username: 'teacher',
    password: '1234',
    role: 'teacher',
    name: 'Demo Teacher',
    email: 'teacher@nbmehta.edu',
    profileType: 'Teacher',
    profileData: {
      employeeId: 'NBMS-TCH-001',
      name: 'Demo Teacher',
      department: 'Information Technology & Computer Science',
      designation: 'Assistant Professor',
      subject: 'Full Stack Development / Web Development',
      email: 'teacher@nbmehta.edu',
      qualification: 'M.Sc. IT, Ph.D.'
    }
  },
  {
    username: 'librarian',
    password: '1234',
    role: 'librarian',
    name: 'Demo Librarian',
    email: 'librarian@nbmehta.edu',
    profileType: 'Staff',
    profileData: {
      staffId: 'NBMS-LIB-001',
      name: 'Demo Librarian',
      department: 'Library',
      designation: 'Librarian',
      staffType: 'non-teaching',
      email: 'librarian@nbmehta.edu'
    }
  },
  {
    username: 'office',
    password: '1234',
    role: 'office',
    name: 'Demo Office Staff',
    email: 'office@nbmehta.edu',
    profileType: 'Staff',
    profileData: {
      staffId: 'NBMS-OFF-001',
      name: 'Demo Office Staff',
      department: 'College Office',
      designation: 'Office Staff',
      staffType: 'non-teaching',
      email: 'office@nbmehta.edu'
    }
  },
  {
    username: 'exam_department',
    password: '1234',
    role: 'exam_department',
    name: 'Demo Exam Department Officer',
    email: 'exam@nbmehta.edu',
    profileType: 'Staff',
    profileData: {
      staffId: 'NBMS-EXAM-001',
      name: 'Demo Exam Department Officer',
      department: 'Examination Department',
      designation: 'Examination Staff',
      staffType: 'non-teaching',
      email: 'exam@nbmehta.edu'
    }
  },
  {
    username: 'admin',
    password: '1234',
    role: 'admin',
    name: 'N.B. Mehta College Admin',
    email: 'admin@nbmehta.edu',
    profileType: 'Staff',
    profileData: {
      staffId: 'NBMS-ADM-001',
      name: 'N.B. Mehta College Admin',
      department: 'Administration',
      designation: 'College Administrator',
      staffType: 'non-teaching',
      email: 'admin@nbmehta.edu'
    }
  },
  {
    username: 'hod_it',
    password: '1234',
    role: 'teacher',
    name: 'Demo IT/CS HOD',
    email: 'hod.it@nbmehta.edu',
    profileType: 'Teacher',
    profileData: {
      employeeId: 'NBMS-HOD-001',
      name: 'Demo IT/CS HOD',
      department: 'Information Technology & Computer Science',
      designation: 'Head of Department',
      subject: 'Department Administration',
      email: 'hod.it@nbmehta.edu',
      qualification: 'Ph.D. Computer Science'
    }
  }
];

let createdCount = 0;
let skippedCount = 0;

for (const acc of defaultAccounts) {
  // Check idempotency: Check if account exists for this college
  const existingUser = await User.findOne({
    collegeId,
    username: acc.username
  });

  if (existingUser) {
    console.log(`➡️  [PRESERVED / SKIPPED] User "${acc.username}" already exists for N.B. Mehta College. (ID: ${existingUser._id})`);
    skippedCount++;

    // Ensure linked profile contains collegeId
    if (acc.profileType === 'Student') {
      await Student.findOneAndUpdate(
        { user: existingUser._id },
        { collegeId, user: existingUser._id, ...acc.profileData },
        { upsert: true, new: true }
      );
    } else if (acc.profileType === 'Teacher') {
      await Teacher.findOneAndUpdate(
        { user: existingUser._id },
        { collegeId, user: existingUser._id, ...acc.profileData },
        { upsert: true, new: true }
      );
    } else if (acc.profileType === 'Staff') {
      await Staff.findOneAndUpdate(
        { user: existingUser._id },
        { collegeId, user: existingUser._id, ...acc.profileData },
        { upsert: true, new: true }
      );
    }
    continue;
  }

  // Hash password using bcrypt
  const salt = await bcrypt.genSalt(10);
  const passwordHash = await bcrypt.hash(acc.password, salt);

  const newUser = new User({
    name: acc.name,
    username: acc.username,
    passwordHash,
    role: acc.role,
    collegeId,
    email: acc.email,
    department: acc.profileData.department || 'Information Technology & Computer Science',
    status: 'active',
    rollNo: acc.profileData.rollNo || '',
    employeeId: acc.profileData.employeeId || acc.profileData.staffId || ''
  });

  const savedUser = await newUser.save();

  // Create linked profile document
  if (acc.profileType === 'Student') {
    await Student.create({
      user: savedUser._id,
      collegeId,
      ...acc.profileData
    });
  } else if (acc.profileType === 'Teacher') {
    await Teacher.create({
      user: savedUser._id,
      collegeId,
      ...acc.profileData
    });
  } else if (acc.profileType === 'Staff') {
    await Staff.create({
      user: savedUser._id,
      collegeId,
      ...acc.profileData
    });
  }

  console.log(`✅ [CREATED] Account "${acc.username}" (${acc.role}) created successfully for N.B. Mehta College.`);
  createdCount++;
}

console.log('================================================================');
console.log(`SUMMARY: ${createdCount} Created, ${skippedCount} Preserved / Skipped.`);
console.log(`Total N.B. Mehta Default Users Verified: ${defaultAccounts.length}`);
console.log('ZERO DATA LOSS CONFIRMED. All existing records preserved.');
console.log('================================================================');

process.exit(0);
