import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from '../models/User.js';
import Student from '../models/Student.js';
import Teacher from '../models/Teacher.js';
import Attendance from '../models/Attendance.js';
import Result from '../models/Result.js';
import Assignment from '../models/Assignment.js';
import Notice from '../models/Notice.js';
import Note from '../models/Note.js';
import Feedback from '../models/Feedback.js';
import Timetable from '../models/Timetable.js';

dotenv.config();

const seedData = async () => {
  try {
    const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/smart_college_portal';
    await mongoose.connect(mongoUri);
    console.log('Connected to MongoDB for Seeding...');

    // Clear existing data
    await User.deleteMany({});
    await Student.deleteMany({});
    await Teacher.deleteMany({});
    await Attendance.deleteMany({});
    await Result.deleteMany({});
    await Assignment.deleteMany({});
    await Notice.deleteMany({});
    await Note.deleteMany({});
    await Feedback.deleteMany({});
    await Timetable.deleteMany({});

    console.log('Cleared existing collections...');

    // Seed Demo Users
    const users = await User.insertMany([
      { name: 'Rahul Sharma', username: 'student', password: '1234', role: 'student', email: 'rahul.student@nbmehta.edu' },
      { name: 'Prof. Anjali Patel', username: 'teacher', password: '1234', role: 'teacher', email: 'patel.teacher@nbmehta.edu' },
      { name: 'Admin Officer', username: 'admin', password: '1234', role: 'admin', email: 'admin@nbmehta.edu' }
    ]);
    console.log(`Seeded ${users.length} Users`);

    // Seed Students
    const students = await Student.insertMany([
      { name: 'Rahul Sharma', rollNo: 'IT-101', course: 'BSc IT', semester: 'Semester V', email: 'rahul.sharma@example.com', phone: '9876543210', department: 'Information Technology' },
      { name: 'Priya Verma', rollNo: 'IT-102', course: 'BSc IT', semester: 'Semester V', email: 'priya.verma@example.com', phone: '9876543211', department: 'Information Technology' },
      { name: 'Amit Kumar', rollNo: 'IT-103', course: 'BSc IT', semester: 'Semester V', email: 'amit.kumar@example.com', phone: '9876543212', department: 'Information Technology' },
      { name: 'Neha Singh', rollNo: 'IT-104', course: 'BSc IT', semester: 'Semester V', email: 'neha.singh@example.com', phone: '9876543213', department: 'Information Technology' },
      { name: 'Rohan Mehta', rollNo: 'IT-105', course: 'BSc IT', semester: 'Semester V', email: 'rohan.mehta@example.com', phone: '9876543214', department: 'Information Technology' },
      { name: 'Sneha Gupta', rollNo: 'IT-106', course: 'BSc IT', semester: 'Semester V', email: 'sneha.gupta@example.com', phone: '9876543215', department: 'Information Technology' }
    ]);
    console.log(`Seeded ${students.length} Students`);

    // Seed Teachers
    const teachers = await Teacher.insertMany([
      { name: 'Prof. Anjali Patel', email: 'patel@nbmehta.edu', department: 'Information Technology', subject: 'Advanced Web Development', phone: '9123456780' },
      { name: 'Prof. Suresh Nair', email: 'nair@nbmehta.edu', department: 'Information Technology', subject: 'Software Engineering', phone: '9123456781' },
      { name: 'Prof. Kavita Desai', email: 'desai@nbmehta.edu', department: 'Computer Science', subject: 'Database Systems', phone: '9123456782' }
    ]);
    console.log(`Seeded ${teachers.length} Teachers`);

    // Seed Attendance
    const today = new Date().toISOString().split('T')[0];
    await Attendance.insertMany([
      { studentId: students[0]._id, rollNo: 'IT-101', studentName: 'Rahul Sharma', subject: 'Web Development', date: today, status: 'Present' },
      { studentId: students[0]._id, rollNo: 'IT-101', studentName: 'Rahul Sharma', subject: 'Software Engg', date: today, status: 'Present' },
      { studentId: students[0]._id, rollNo: 'IT-101', studentName: 'Rahul Sharma', subject: 'Database Systems', date: today, status: 'Present' },
      { studentId: students[0]._id, rollNo: 'IT-101', studentName: 'Rahul Sharma', subject: 'Computer Networks', date: today, status: 'Absent' },
      { studentId: students[1]._id, rollNo: 'IT-102', studentName: 'Priya Verma', subject: 'Web Development', date: today, status: 'Present' },
      { studentId: students[2]._id, rollNo: 'IT-103', studentName: 'Amit Kumar', subject: 'Web Development', date: today, status: 'Absent' }
    ]);
    console.log('Seeded Attendance Records');

    // Seed Results
    await Result.insertMany([
      { studentId: students[0]._id, rollNo: 'IT-101', studentName: 'Rahul Sharma', subject: 'Web Technology', examType: 'Semester Internal', marks: 85, totalMarks: 100, percentage: 85, status: 'Pass', published: true },
      { studentId: students[0]._id, rollNo: 'IT-101', studentName: 'Rahul Sharma', subject: 'Software Engineering', examType: 'Semester Internal', marks: 78, totalMarks: 100, percentage: 78, status: 'Pass', published: true },
      { studentId: students[0]._id, rollNo: 'IT-101', studentName: 'Rahul Sharma', subject: 'Database Management Systems', examType: 'Semester Internal', marks: 92, totalMarks: 100, percentage: 92, status: 'Pass', published: true },
      { studentId: students[1]._id, rollNo: 'IT-102', studentName: 'Priya Verma', subject: 'Web Technology', examType: 'Semester Internal', marks: 90, totalMarks: 100, percentage: 90, status: 'Pass', published: true }
    ]);
    console.log('Seeded Results');

    // Seed Assignments
    await Assignment.insertMany([
      { title: 'Create MERN Stack Authentication System', description: 'Implement React frontend with Express JWT/session authentication and MongoDB user model.', dueDate: '2026-09-15', subject: 'Advanced Web Development', createdBy: 'Prof. Anjali Patel' },
      { title: 'Software Requirement Specification (SRS)', description: 'Draft comprehensive IEEE format SRS document for Smart College Portal project.', dueDate: '2026-09-20', subject: 'Software Engineering', createdBy: 'Prof. Suresh Nair' },
      { title: 'MongoDB Indexing & Aggregation Practice', description: 'Write MongoDB queries using map, filter, group, and match aggregations.', dueDate: '2026-09-25', subject: 'Database Systems', createdBy: 'Prof. Kavita Desai' }
    ]);
    console.log('Seeded Assignments');

    // Seed Notices
    await Notice.insertMany([
      { title: 'Semester V Practical Examination Schedule', content: 'BSc IT Semester V practical exams will commence from September 28, 2026. All students must submit lab books.', postedBy: 'Exam Cell' },
      { title: 'Gokhale Education Society Centenary Celebration', content: 'N.B. Mehta Science College invites all students to participation in Centenary Annual Cultural Festival.', postedBy: 'Principal Office' },
      { title: 'Submission of Final Year Project Proposals', content: 'Submit your mini-project / main project documentation to your respective guide before Friday.', postedBy: 'Dept of IT' }
    ]);
    console.log('Seeded Notices');

    // Seed Notes
    await Note.insertMany([
      { title: 'React Hooks & State Management Guide', subject: 'Web Technology', description: 'Complete notes covering useState, useEffect, useContext, and Axios integration.', fileUrl: '#', uploadedBy: 'Prof. Anjali Patel' },
      { title: 'Node.js & Express REST API Architecture', subject: 'Web Technology', description: 'Detailed PDF on Express router setup, middleware, CORS, and HTTP request methods.', fileUrl: '#', uploadedBy: 'Prof. Anjali Patel' },
      { title: 'Relational vs NoSQL MongoDB Databases', subject: 'Database Systems', description: 'Comparison of relational schemas vs document-based MongoDB models with CRUD examples.', fileUrl: '#', uploadedBy: 'Prof. Kavita Desai' }
    ]);
    console.log('Seeded Notes');

    // Seed Timetable
    await Timetable.insertMany([
      { day: 'Monday', subject: 'Advanced Web Development (Lab)', time: '09:00 AM - 11:00 AM', division: 'BSc IT Sem V', faculty: 'Prof. Anjali Patel' },
      { day: 'Tuesday', subject: 'Software Engineering', time: '11:15 AM - 12:15 PM', division: 'BSc IT Sem V', faculty: 'Prof. Suresh Nair' },
      { day: 'Wednesday', subject: 'Database Systems', time: '10:00 AM - 11:00 AM', division: 'BSc IT Sem V', faculty: 'Prof. Kavita Desai' },
      { day: 'Thursday', subject: 'Computer Networks', time: '09:00 AM - 10:00 AM', division: 'BSc IT Sem V', faculty: 'Prof. Mehta' },
      { day: 'Friday', subject: 'Project Seminar & Viva', time: '11:15 AM - 01:15 PM', division: 'BSc IT Sem V', faculty: 'Dept. of IT' }
    ]);
    console.log('Seeded Timetable');

    // Seed Feedback
    await Feedback.insertMany([
      { studentId: 'IT-101', studentName: 'Rahul Sharma', message: 'The MERN stack practical lectures are very insightful and easy to understand.' },
      { studentId: 'IT-102', studentName: 'Priya Verma', message: 'Kindly upload additional reference notes for MongoDB Aggregation Pipeline.' }
    ]);
    console.log('Seeded Feedback');

    console.log('Database Seeding Completed Successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Seeding Error:', error);
    process.exit(1);
  }
};

seedData();
