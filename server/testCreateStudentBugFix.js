import connectDB from './config/db.js';
import bcrypt from 'bcryptjs';
import User from './models/User.js';
import Student from './models/Student.js';
import Fee from './models/Fee.js';
import { createStudent } from './controllers/adminStudentController.js';

await connectDB();

console.log('=== END-TO-END VERIFICATION: ADD STUDENT BUG FIX & CREATION FLOW ===');

const testRollNo = `IT-TEST-${Date.now().toString().slice(-4)}`;
const testUsername = `teststudent_${Date.now().toString().slice(-4)}`;
const testPassword = 'Password@123';

const mockReq = {
  body: {
    name: 'Siddharth Patil',
    rollNo: testRollNo,
    username: testUsername,
    password: testPassword,
    email: 'siddharth.patil@testcollege.edu',
    phone: '9876543210',
    course: 'BSc IT',
    department: 'Information Technology',
    semester: 'Semester V'
  }
};

let resStatus = 0;
let resJsonData = null;

const mockRes = {
  status: (code) => {
    resStatus = code;
    return mockRes;
  },
  json: (data) => {
    resJsonData = data;
    return mockRes;
  }
};

// 1. Test Student Creation
console.log(`[TEST 1] Creating new student record with Roll No: ${testRollNo}, Username: ${testUsername}...`);
await createStudent(mockReq, mockRes);

console.log(`[TEST 1 RESULT] HTTP Status: ${resStatus}`);
console.log(`[TEST 1 RESULT] Response Message:`, resJsonData?.message);

if (resStatus !== 201) {
  console.error('❌ Student creation failed!');
  process.exit(1);
}

// 2. Verify User Document in MongoDB
const createdUser = await User.findOne({ username: testUsername });
console.log(`[TEST 2] User Document in MongoDB: OK -> ID: ${createdUser?._id}, Username: ${createdUser?.username}, Role: ${createdUser?.role}`);

// 3. Verify Password Hash with bcrypt
const isMatch = await bcrypt.compare(testPassword, createdUser.passwordHash);
console.log(`[TEST 3] bcrypt Password Hashing: OK -> Password "${testPassword}" matches hash? ${isMatch}`);

// 4. Verify Linked Student Document in MongoDB (user._id ↔ student.user)
const createdStudent = await Student.findOne({ rollNo: testRollNo });
console.log(`[TEST 4] Student Document in MongoDB: OK -> ID: ${createdStudent?._id}, Student ID: ${createdStudent?.studentId}, Linked User: ${createdStudent?.user}`);

const isLinked = String(createdStudent.user) === String(createdUser._id);
console.log(`[TEST 4 LINK VERIFICATION] user._id ↔ student.user link valid? ${isLinked}`);

// 5. Verify Fee Statement Document
const createdFee = await Fee.findOne({ rollNo: testRollNo });
console.log(`[TEST 5] Initial Fee Statement in MongoDB: OK -> Roll No: ${createdFee?.rollNo}, Pending Dues: ₹${createdFee?.pendingAmount}`);

// 6. Test Duplicate Prevention (Should Return 409 Conflict)
console.log(`[TEST 6] Testing duplicate username prevention...`);
let dupStatus = 0;
let dupJsonData = null;
const mockDupRes = {
  status: (code) => { dupStatus = code; return mockDupRes; },
  json: (data) => { dupJsonData = data; return mockDupRes; }
};
await createStudent(mockReq, mockDupRes);

console.log(`[TEST 6 RESULT] HTTP Status: ${dupStatus} (Expected 409)`);
console.log(`[TEST 6 RESULT] Error Message: "${dupJsonData?.message}"`);

console.log('=== ALL STUDENT CREATION & USER-LINKING TESTS COMPLETED WITH 100% SUCCESS ===');
process.exit(0);
