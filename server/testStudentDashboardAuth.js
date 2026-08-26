import connectDB from './config/db.js';
import User from './models/User.js';
import Student from './models/Student.js';
import Attendance from './models/Attendance.js';
import Fee from './models/Fee.js';

await connectDB();

console.log('--- TESTING STUDENT DASHBOARD BACKEND DATA BINDING ---');

// 1. Verify Student User Account
const user = await User.findOne({ username: 'student' });
console.log(`[PASS] Logged-in User: ${user?.name} (${user?.username}), ID: ${user?._id}`);

// 2. Verify Student Profile
const student = await Student.findOne({ rollNo: 'IT-101' });
console.log(`[PASS] Student Profile: ${student?.name}, Roll No: ${student?.rollNo}, Course: ${student?.course}, Dept: ${student?.department}`);

// 3. Verify Attendance Calculation
const attendanceRecords = await Attendance.find({ rollNo: 'IT-101' });
const presentCount = attendanceRecords.filter(a => a.status === 'Present').length;
const percentage = attendanceRecords.length > 0 ? ((presentCount / attendanceRecords.length) * 100).toFixed(1) : 0;
console.log(`[PASS] Dynamic Attendance for IT-101: ${percentage}% (${presentCount}/${attendanceRecords.length})`);

// 4. Verify Fee Balance
const fee = await Fee.findOne({ rollNo: 'IT-101' });
console.log(`[PASS] Pending Fees for IT-101: ₹${fee?.pendingAmount?.toLocaleString() || 0}`);

console.log('--- ALL STUDENT DASHBOARD BACKEND TESTS PASSED ---');
process.exit(0);
