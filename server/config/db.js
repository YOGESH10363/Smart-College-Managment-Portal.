import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import Student from '../models/Student.js';
import Teacher from '../models/Teacher.js';
import Staff from '../models/Staff.js';
import Department from '../models/Department.js';
import Book from '../models/Book.js';
import LibraryTransaction from '../models/LibraryTransaction.js';
import Application from '../models/Application.js';
import Fee from '../models/Fee.js';
import Exam from '../models/Exam.js';
import HallTicket from '../models/HallTicket.js';
import Attendance from '../models/Attendance.js';
import Result from '../models/Result.js';
import Assignment from '../models/Assignment.js';
import AssignmentSubmission from '../models/AssignmentSubmission.js';
import Notice from '../models/Notice.js';
import Note from '../models/Note.js';
import Feedback from '../models/Feedback.js';
import SupportTicket from '../models/SupportTicket.js';
import ProfileChangeRequest from '../models/ProfileChangeRequest.js';
import CredentialRecovery from '../models/CredentialRecovery.js';
import Notification from '../models/Notification.js';
import Timetable from '../models/Timetable.js';
import Event from '../models/Event.js';
import College from '../models/College.js';
import { seedCollegesDirect } from '../seeds/seedColleges.js';
import { seedExpandedCollegesDirect } from '../seeds/seedExpandedColleges.js';

const autoSeedData = async () => {
  // Always seed expanded college master dataset if count is low
  const activeCollegesCount = await College.countDocuments({ isActive: true });
  if (activeCollegesCount < 90) {
    console.log('Populating complete College master dataset (90+ colleges) to database...');
    await seedCollegesDirect();
    await seedExpandedCollegesDirect();
  }

  const userCount = await User.countDocuments();
  if (userCount >= 6) return;

  console.log('Seeding initial demo data for 6 roles to database with bcrypt password hashing...');

  // Reset demo user collections
  await User.deleteMany({});
  await Student.deleteMany({});
  await Teacher.deleteMany({});
  await Staff.deleteMany({});
  await Department.deleteMany({});
  await Book.deleteMany({});
  await LibraryTransaction.deleteMany({});
  await Application.deleteMany({});
  await Fee.deleteMany({});
  await Exam.deleteMany({});
  await HallTicket.deleteMany({});
  await Attendance.deleteMany({});
  await Result.deleteMany({});
  await Assignment.deleteMany({});
  await AssignmentSubmission.deleteMany({});
  await Notice.deleteMany({});
  await Note.deleteMany({});
  await Feedback.deleteMany({});
  await SupportTicket.deleteMany({});
  await ProfileChangeRequest.deleteMany({});
  await CredentialRecovery.deleteMany({});
  await Notification.deleteMany({});
  await Timetable.deleteMany({});
  await Event.deleteMany({});

  // Hash default password '1234' with bcrypt
  const salt = await bcrypt.genSalt(10);
  const passHash = await bcrypt.hash('1234', salt);

  // 1. Seed 6 Demo Users
  await User.insertMany([
    { name: 'Rahul Sharma', username: 'student', passwordHash: passHash, role: 'student', status: 'active', email: 'student@nbmehta.edu' },
    { name: 'Prof. Anjali Patel', username: 'teacher', passwordHash: passHash, role: 'teacher', status: 'active', email: 'teacher@nbmehta.edu' },
    { name: 'Mr. Ramesh Joshi', username: 'librarian', passwordHash: passHash, role: 'librarian', status: 'active', email: 'librarian@nbmehta.edu' },
    { name: 'Mrs. Sunita Kulkarni', username: 'office', passwordHash: passHash, role: 'office', status: 'active', email: 'office@nbmehta.edu' },
    { name: 'Exam Controller Officer', username: 'exam_department', passwordHash: passHash, role: 'exam_department', status: 'active', email: 'exam@nbmehta.edu' },
    { name: 'Principal Executive Admin', username: 'admin', passwordHash: passHash, role: 'admin', status: 'active', email: 'admin@nbmehta.edu' }
  ]);

  // 2. Seed Departments
  await Department.insertMany([
    { name: 'Information Technology', code: 'IT', hod: 'Prof. Anjali Patel', description: 'Department of IT & Web Software Development', contactEmail: 'it@nbmehta.edu', contactNumber: '9123456701' },
    { name: 'Computer Science', code: 'CS', hod: 'Prof. Kavita Desai', description: 'Department of Algorithms & Systems', contactEmail: 'cs@nbmehta.edu', contactNumber: '9123456702' },
    { name: 'Commerce & Management', code: 'COM', hod: 'Prof. Vinod Shah', description: 'Department of Accounting & Business Administration', contactEmail: 'com@nbmehta.edu', contactNumber: '9123456703' },
    { name: 'Physics', code: 'PHY', hod: 'Dr. Rajesh Patil', description: 'Department of Physical Sciences', contactEmail: 'phy@nbmehta.edu', contactNumber: '9123456704' },
    { name: 'Chemistry', code: 'CHEM', hod: 'Dr. Meena Rao', description: 'Department of Chemical Sciences', contactEmail: 'chem@nbmehta.edu', contactNumber: '9123456705' },
    { name: 'Mathematics', code: 'MATH', hod: 'Prof. Suresh Nair', description: 'Department of Applied Mathematics', contactEmail: 'math@nbmehta.edu', contactNumber: '9123456706' }
  ]);

  // 3. Seed Students (with studentId)
  const students = await Student.insertMany([
    { studentId: 'STU-101', rollNo: 'IT-101', admissionNumber: 'ADM-2024-01', name: 'Rahul Sharma', course: 'BSc IT', semester: 'Semester V', email: 'rahul.sharma@example.com', phone: '9876543210', department: 'Information Technology' },
    { studentId: 'STU-102', rollNo: 'IT-102', admissionNumber: 'ADM-2024-02', name: 'Priya Verma', course: 'BSc IT', semester: 'Semester V', email: 'priya.verma@example.com', phone: '9876543211', department: 'Information Technology' },
    { studentId: 'STU-103', rollNo: 'IT-103', admissionNumber: 'ADM-2024-03', name: 'Amit Kumar', course: 'BSc IT', semester: 'Semester V', email: 'amit.kumar@example.com', phone: '9876543212', department: 'Information Technology' },
    { studentId: 'STU-104', rollNo: 'IT-104', admissionNumber: 'ADM-2024-04', name: 'Neha Singh', course: 'BSc IT', semester: 'Semester V', email: 'neha.singh@example.com', phone: '9876543213', department: 'Information Technology' },
    { studentId: 'STU-105', rollNo: 'IT-105', admissionNumber: 'ADM-2024-05', name: 'Rohan Mehta', course: 'BSc IT', semester: 'Semester V', email: 'rohan.mehta@example.com', phone: '9876543214', department: 'Information Technology' }
  ]);

  // 4. Seed Teachers (with employeeId)
  await Teacher.insertMany([
    { employeeId: 'EMP-201', name: 'Prof. Anjali Patel', email: 'patel@nbmehta.edu', department: 'Information Technology', subject: 'Advanced Web Development', phone: '9123456780' },
    { employeeId: 'EMP-202', name: 'Prof. Suresh Nair', email: 'nair@nbmehta.edu', department: 'Information Technology', subject: 'Software Engineering', phone: '9123456781' },
    { employeeId: 'EMP-203', name: 'Prof. Kavita Desai', email: 'desai@nbmehta.edu', department: 'Computer Science', subject: 'Database Systems', phone: '9123456782' }
  ]);

  // 5. Seed Non-Teaching Staff
  await Staff.insertMany([
    { staffId: 'STF-101', name: 'Mrs. Sunita Kulkarni', email: 'sunita@nbmehta.edu', phone: '9822011223', department: 'General Office', designation: 'Head Clerk', joiningDate: '2018-06-15', status: 'Active' },
    { staffId: 'STF-102', name: 'Mr. Prakash Shinde', email: 'prakash@nbmehta.edu', phone: '9822011224', department: 'Accounts', designation: 'Accountant', joiningDate: '2020-08-01', status: 'Active' },
    { staffId: 'STF-103', name: 'Mr. Ganesh Jadhav', email: 'ganesh@nbmehta.edu', phone: '9822011225', department: 'IT Department', designation: 'Lab Assistant', joiningDate: '2021-01-10', status: 'Active' }
  ]);

  // 6. Seed Books & Transactions
  await Book.insertMany([
    { bookId: 'BK-101', isbn: '978-0131103627', title: 'Mastering the MERN Stack', author: 'Ethan Brown', publisher: 'OReilly', category: 'Web Development', department: 'Information Technology', quantity: 5, availableQuantity: 4, shelfNumber: 'A-12' },
    { bookId: 'BK-102', isbn: '978-0321125217', title: 'Software Engineering Principles', author: 'Ian Sommerville', publisher: 'Pearson', category: 'Software Engineering', department: 'Information Technology', quantity: 6, availableQuantity: 6, shelfNumber: 'B-04' },
    { bookId: 'BK-103', isbn: '978-0073523323', title: 'Database System Concepts', author: 'Silberschatz', publisher: 'McGraw-Hill', category: 'Databases', department: 'Computer Science', quantity: 4, availableQuantity: 3, shelfNumber: 'C-08' },
    { bookId: 'BK-104', isbn: '978-0133594140', title: 'Computer Networks', author: 'Andrew S. Tanenbaum', publisher: 'Pearson', category: 'Networking', department: 'Information Technology', quantity: 5, availableQuantity: 5, shelfNumber: 'D-15' }
  ]);

  await LibraryTransaction.insertMany([
    { rollNo: 'IT-101', studentName: 'Rahul Sharma', bookId: 'BK-101', bookTitle: 'Mastering the MERN Stack', issueDate: '2026-08-10', dueDate: '2026-08-24', renewalCount: 0, status: 'Issued' },
    { rollNo: 'IT-101', studentName: 'Rahul Sharma', bookId: 'BK-103', bookTitle: 'Database System Concepts', issueDate: '2026-08-01', dueDate: '2026-08-15', renewalCount: 1, status: 'Overdue' }
  ]);

  // 7. Seed Applications
  await Application.insertMany([
    { applicationId: 'APP-100234', rollNo: 'IT-101', studentName: 'Rahul Sharma', course: 'BSc IT', applicationType: 'Bonafide Certificate', recipientRole: 'office', recipientUser: 'General Office', subject: 'Request for Bonafide Certificate for Bus Pass', description: 'I require a bonafide certificate to renew my state transport monthly student pass.', requiredDate: '2026-08-28', status: 'Submitted' }
  ]);

  // 8. Seed Fees & Exams
  await Fee.insertMany([
    { rollNo: 'IT-101', studentName: 'Rahul Sharma', course: 'BSc IT', semester: 'Semester V', totalFees: 25000, paidAmount: 15000, pendingAmount: 10000, paymentStatus: 'Partial', paymentMode: 'UPI', receiptNumber: 'REC-90812', lastPaymentDate: '2026-07-15' },
    { rollNo: 'IT-102', studentName: 'Priya Verma', course: 'BSc IT', semester: 'Semester V', totalFees: 25000, paidAmount: 25000, pendingAmount: 0, paymentStatus: 'Paid', paymentMode: 'Bank Transfer', receiptNumber: 'REC-90813', lastPaymentDate: '2026-06-20' }
  ]);

  await Exam.insertMany([
    { title: 'Semester V Internal Theory Exam', examType: 'Internal Examination', subject: 'Advanced Web Development', course: 'BSc IT', semester: 'Semester V', date: '2026-09-10', startTime: '10:00 AM', endTime: '11:30 AM', room: 'Hall 3', status: 'Published' }
  ]);

  await HallTicket.create({
    rollNo: 'IT-101',
    studentName: 'Rahul Sharma',
    course: 'BSc IT',
    semester: 'Semester V',
    examType: 'Semester V Final Examination',
    examCenter: 'N.B. Mehta Science College, Bordi - Hall 3',
    schedule: [
      { subject: 'Advanced Web Development', date: '2026-09-10', time: '10:00 AM - 01:00 PM', room: 'Hall 3' },
      { subject: 'Software Engineering', date: '2026-09-12', time: '10:00 AM - 01:00 PM', room: 'Hall 3' }
    ],
    status: 'Published'
  });

  await Result.insertMany([
    { studentId: students[0]._id, rollNo: 'IT-101', studentName: 'Rahul Sharma', subject: 'Web Technology', examType: 'Internal Examination', marks: 85, totalMarks: 100, percentage: 85, grade: 'O', status: 'Published', enteredBy: 'Prof. Anjali Patel' },
    { studentId: students[0]._id, rollNo: 'IT-101', studentName: 'Rahul Sharma', subject: 'Software Engineering', examType: 'Internal Examination', marks: 78, totalMarks: 100, percentage: 78, grade: 'A+', status: 'Published', enteredBy: 'Prof. Suresh Nair' }
  ]);

  console.log('Database auto-seeding completed successfully!');
};

const connectDB = async () => {
  const uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/smart_college_management';

  try {
    const conn = await mongoose.connect(uri, { serverSelectionTimeoutMS: 2000 });
    console.log(`MongoDB Connected: ${conn.connection.host}`);
    await autoSeedData();
  } catch (error) {
    console.log('Local MongoDB service not found. Initializing MongoMemoryServer fallback...');
    try {
      const { MongoMemoryServer } = await import('mongodb-memory-server');
      const mongod = await MongoMemoryServer.create();
      const mongoUri = mongod.getUri();
      const conn = await mongoose.connect(mongoUri);
      console.log(`MongoMemoryServer Connected: ${conn.connection.host}`);
      await autoSeedData();
    } catch (memErr) {
      console.error('Failed to initialize fallback database:', memErr.message);
      process.exit(1);
    }
  }
};

export default connectDB;
