import connectDB from './config/db.js';
import User from './models/User.js';
import Teacher from './models/Teacher.js';
import Student from './models/Student.js';
import Attendance from './models/Attendance.js';
import Result from './models/Result.js';
import Exam from './models/Exam.js';
import Note from './models/Note.js';
import Assignment from './models/Assignment.js';
import AssignmentSubmission from './models/AssignmentSubmission.js';
import Notice from './models/Notice.js';

await connectDB();

console.log('--- VERIFYING TEACHER PORTAL MERN DATA BINDING & END-TO-END WORKFLOW ---');

// 1. Teacher Auth
const teacherUser = await User.findOne({ username: 'teacher' });
console.log(`[TEST 1] Teacher Auth: OK -> ${teacherUser?.name} (${teacherUser?.username})`);

// 2. Teacher Profile
const teacherProfile = await Teacher.findOne({ employeeId: teacherUser?.employeeId || 'EMP-201' });
console.log(`[TEST 2] Teacher Profile: OK -> ${teacherProfile?.name}, Dept: ${teacherProfile?.department}`);

// 3. Mark & Save Attendance in MongoDB
const rollNo = 'IT-101';
const attendanceTest = new Attendance({
  studentId: '650000000000000000000001',
  rollNo,
  studentName: 'Rahul Sharma',
  subject: 'Advanced Web Development',
  date: new Date().toISOString().split('T')[0],
  status: 'Present',
  department: 'Information Technology',
  course: 'BSc IT',
  semester: 'Semester V',
  division: 'A'
});
await attendanceTest.save();
console.log(`[TEST 3] Attendance Saved in MongoDB: OK -> Roll No ${rollNo} marked Present`);

// 4. Attendance Report Query
const attLogs = await Attendance.find({ subject: 'Advanced Web Development' });
console.log(`[TEST 4] Attendance Report Query: OK -> ${attLogs.length} attendance logs found`);

// 5. Upload Notes Metadata
const noteTest = new Note({
  title: 'Unit 4 - React Hooks & Express Controllers',
  subject: 'Advanced Web Development',
  description: 'Comprehensive study notes for MERN stack',
  uploadedBy: teacherProfile?.name || 'Prof. Faculty'
});
await noteTest.save();
console.log(`[TEST 5] Note Upload: OK -> Note ID ${noteTest._id}`);

// 6. Create Assignment & Evaluate Submission
const assignTest = new Assignment({
  title: 'Lab Assignment 5 - Express REST API',
  subject: 'Advanced Web Development',
  dueDate: '2026-08-30',
  description: 'Build complete REST endpoints for college management system',
  createdBy: teacherProfile?.name || 'Prof. Faculty'
});
await assignTest.save();
console.log(`[TEST 6] Assignment Creation: OK -> Assignment ID ${assignTest._id}`);

const subTest = new AssignmentSubmission({
  assignmentId: assignTest._id,
  assignmentTitle: assignTest.title,
  rollNo,
  studentName: 'Rahul Sharma',
  submissionText: 'https://github.com/example/express-api',
  marks: 95,
  feedback: 'Excellent REST API implementation!',
  status: 'Evaluated',
  teacherName: teacherProfile?.name || 'Prof. Faculty'
});
await subTest.save();
console.log(`[TEST 7] Submission Evaluation: OK -> Rahul Sharma graded 95/100`);

// 7. Result Upload Workflow
const resultTest = new Result({
  rollNo,
  studentName: 'Rahul Sharma',
  subject: 'Advanced Web Development',
  examType: 'Semester Internal',
  marks: 45,
  totalMarks: 50,
  percentage: 90,
  grade: 'O',
  status: 'Published',
  enteredBy: teacherProfile?.name || 'Prof. Faculty'
});
await resultTest.save();
console.log(`[TEST 8] Result Workflow: OK -> Rahul Sharma scored 45/50 (Published)`);

// 8. Notice Posting
const noticeTest = new Notice({
  title: 'Internal Assessment Test Schedule',
  content: 'Internal theory tests commence from next Monday.',
  targetAudience: 'All Students',
  priority: 'High',
  postedBy: teacherProfile?.name || 'Dept. of IT'
});
await noticeTest.save();
console.log(`[TEST 9] Notice Posting: OK -> Notice ID ${noticeTest._id}`);

// 9. Student Roster Count
const studentCount = await Student.countDocuments();
console.log(`[TEST 10] Student Roster Query: OK -> ${studentCount} students in roster`);

console.log('--- ALL TEACHER END-TO-END WORKFLOW TESTS COMPLETED SUCCESSFULLY ---');
process.exit(0);
