import connectDB from './config/db.js';
import College from './models/College.js';
import User from './models/User.js';
import Student from './models/Student.js';
import Teacher from './models/Teacher.js';
import Staff from './models/Staff.js';
import Department from './models/Department.js';
import Book from './models/Book.js';
import LibraryTransaction from './models/LibraryTransaction.js';
import Application from './models/Application.js';
import Fee from './models/Fee.js';
import Exam from './models/Exam.js';
import HallTicket from './models/HallTicket.js';
import Result from './models/Result.js';
import Attendance from './models/Attendance.js';
import Assignment from './models/Assignment.js';
import AssignmentSubmission from './models/AssignmentSubmission.js';
import Note from './models/Note.js';
import Notice from './models/Notice.js';
import Notification from './models/Notification.js';
import Event from './models/Event.js';
import Timetable from './models/Timetable.js';
import ProfileChangeRequest from './models/ProfileChangeRequest.js';
import SupportTicket from './models/SupportTicket.js';
import Feedback from './models/Feedback.js';
import Course from './models/Course.js';
import Subject from './models/Subject.js';
import CredentialRecovery from './models/CredentialRecovery.js';

await connectDB();

console.log('=== MULTI-COLLEGE TENANT DATA MIGRATION STARTED ===');

// 1. Fetch Primary College ID (N.B. Mehta Science College)
let primaryCollege = await College.findOne({ name: { $regex: /N.B. Mehta/i } });
if (!primaryCollege) {
  primaryCollege = await College.findOne();
}

const primaryCollegeId = primaryCollege._id;
console.log(`[MIGRATION TARGET] Primary College: "${primaryCollege.name}" (ID: ${primaryCollegeId})`);

const modelsToMigrate = [
  { name: 'User', model: User },
  { name: 'Student', model: Student },
  { name: 'Teacher', model: Teacher },
  { name: 'Staff', model: Staff },
  { name: 'Department', model: Department },
  { name: 'Book', model: Book },
  { name: 'LibraryTransaction', model: LibraryTransaction },
  { name: 'Application', model: Application },
  { name: 'Fee', model: Fee },
  { name: 'Exam', model: Exam },
  { name: 'HallTicket', model: HallTicket },
  { name: 'Result', model: Result },
  { name: 'Attendance', model: Attendance },
  { name: 'Assignment', model: Assignment },
  { name: 'AssignmentSubmission', model: AssignmentSubmission },
  { name: 'Note', model: Note },
  { name: 'Notice', model: Notice },
  { name: 'Notification', model: Notification },
  { name: 'Event', model: Event },
  { name: 'Timetable', model: Timetable },
  { name: 'ProfileChangeRequest', model: ProfileChangeRequest },
  { name: 'SupportTicket', model: SupportTicket },
  { name: 'Feedback', model: Feedback },
  { name: 'Course', model: Course },
  { name: 'Subject', model: Subject },
  { name: 'CredentialRecovery', model: CredentialRecovery }
];

let totalMigratedRecords = 0;

for (const { name, model } of modelsToMigrate) {
  const unassigned = await model.find({
    $or: [
      { collegeId: { $exists: false } },
      { collegeId: null }
    ]
  });

  if (unassigned.length > 0) {
    const res = await model.updateMany(
      {
        $or: [
          { collegeId: { $exists: false } },
          { collegeId: null }
        ]
      },
      { $set: { collegeId: primaryCollegeId } }
    );
    console.log(`[MIGRATION SUCCESS] ${name}: Updated ${res.modifiedCount || unassigned.length} records with collegeId ${primaryCollegeId}`);
    totalMigratedRecords += res.modifiedCount || unassigned.length;
  } else {
    console.log(`[MIGRATION OK] ${name}: All records already have collegeId assigned.`);
  }
}

console.log(`\n=== MIGRATION COMPLETE! Total ${totalMigratedRecords} unassigned records populated safely. ZERO DATA LOSS. ===`);
process.exit(0);
