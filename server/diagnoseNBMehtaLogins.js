import bcrypt from 'bcryptjs';
import connectDB from './config/db.js';
import College from './models/College.js';
import User from './models/User.js';
import Student from './models/Student.js';
import Teacher from './models/Teacher.js';
import Staff from './models/Staff.js';
import { login } from './controllers/authController.js';

await connectDB();

console.log('================================================================');
console.log('DIAGNOSTIC REPORT: N.B. MEHTA DEFAULT ACCOUNTS');
console.log('================================================================');

const college = await College.findOne({ name: { $regex: /N.B. Mehta/i } });
console.log('Target College:', college ? { _id: college._id.toString(), name: college.name } : 'NOT FOUND');

const collegeIdStr = college ? college._id.toString() : '6a8d0a5dbda3501e8688cfa7';

const targetUsernames = ['student', 'teacher', 'librarian', 'office', 'exam_department', 'admin', 'hod_it'];

for (const uname of targetUsernames) {
  console.log(`\n--- Inspecting User: "${uname}" ---`);

  // Query User document
  const user = await User.findOne({ username: uname, collegeId: college._id }).lean();

  if (!user) {
    console.log(`❌ User "${uname}" NOT FOUND in MongoDB for collegeId ${collegeIdStr}`);
    // Check if user exists anywhere without collegeId restriction
    const anyUser = await User.findOne({ username: uname }).lean();
    if (anyUser) {
      console.log(`⚠️ User "${uname}" exists under DIFFERENT collegeId: ${anyUser.collegeId}`);
    }
    continue;
  }

  console.log(`ID: ${user._id}`);
  console.log(`Username: "${user.username}"`);
  console.log(`Role: "${user.role}"`);
  console.log(`Status: "${user.status}"`);
  console.log(`CollegeId: ${user.collegeId} (Type: ${typeof user.collegeId})`);
  console.log(`PasswordHash: "${user.passwordHash.substring(0, 20)}..."`);

  // Verify bcrypt match with "1234"
  let isMatch = false;
  if (user.passwordHash.startsWith('$2a$') || user.passwordHash.startsWith('$2b$')) {
    isMatch = await bcrypt.compare('1234', user.passwordHash);
  } else {
    isMatch = ('1234' === user.passwordHash);
  }
  console.log(`Bcrypt Match with "1234": ${isMatch ? '✅ MATCH' : '❌ NO MATCH'}`);

  // Test API login invocation
  let resStatus = 200;
  let resData = null;
  const mockReq = {
    body: {
      username: uname,
      password: '1234',
      role: user.role,
      collegeId: collegeIdStr
    },
    headers: { 'x-college-id': collegeIdStr }
  };
  const mockRes = {
    status: (code) => {
      resStatus = code;
      return { json: (d) => { resData = d; } };
    },
    json: (d) => {
      resStatus = 200;
      resData = d;
    }
  };

  await login(mockReq, mockRes);

  console.log(`API Login Response Status: ${resStatus}`);
  console.log(`API Login Response Message/Data:`, resStatus === 200 ? `SUCCESS (User ID: ${resData._id}, Role: ${resData.role}, ProfileId: ${resData.profileId})` : resData);
}

process.exit(0);
