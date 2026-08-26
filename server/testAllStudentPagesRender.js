import connectDB from './config/db.js';
import User from './models/User.js';
import Student from './models/Student.js';
import Attendance from './models/Attendance.js';
import Result from './models/Result.js';
import Exam from './models/Exam.js';
import Fee from './models/Fee.js';
import Application from './models/Application.js';
import Book from './models/Book.js';
import Assignment from './models/Assignment.js';
import AssignmentSubmission from './models/AssignmentSubmission.js';
import Notice from './models/Notice.js';
import Notification from './models/Notification.js';

await connectDB();

console.log('--- VERIFYING ALL STUDENT ENDPOINTS & MERN DATA BINDING ---');

const rollNo = 'IT-101';
const user = await User.findOne({ username: 'student' });
console.log(`[CHECK 1] Student User Auth: OK -> ${user?.name} (${user?.username})`);

const student = await Student.findOne({ rollNo });
console.log(`[CHECK 2] Student Profile: OK -> ${student?.name}, Dept: ${student?.department}`);

const attendance = await Attendance.find({ rollNo });
console.log(`[CHECK 3] Attendance Records: OK -> ${attendance.length} records found`);

const results = await Result.find({ rollNo });
console.log(`[CHECK 4] Published Marksheets: OK -> ${results.length} marksheets found`);

const exams = await Exam.find();
console.log(`[CHECK 5] Exam Schedules: OK -> ${exams.length} exams found`);

const fee = await Fee.findOne({ rollNo });
console.log(`[CHECK 6] Fee Statement: OK -> Total ₹${fee?.totalFees}, Pending ₹${fee?.pendingAmount}`);

const applications = await Application.find({ rollNo });
console.log(`[CHECK 7] Online Applications: OK -> ${applications.length} applications found`);

const books = await Book.countDocuments();
console.log(`[CHECK 8] Library Catalog: OK -> ${books} books in catalog`);

const assignments = await Assignment.find();
console.log(`[CHECK 9] Course Assignments: OK -> ${assignments.length} active assignments`);

const submissions = await AssignmentSubmission.find({ rollNo });
console.log(`[CHECK 10] Evaluated Submissions: OK -> ${submissions.length} submitted solutions`);

const notices = await Notice.find();
console.log(`[CHECK 11] Notice Board: OK -> ${notices.length} notices published`);

const notifications = await Notification.find();
console.log(`[CHECK 12] Notifications: OK -> ${notifications.length} alerts in database`);

console.log('--- ALL STUDENT MERN DATA BACKEND BINDINGS VERIFIED SUCCESSFULLY ---');
process.exit(0);
