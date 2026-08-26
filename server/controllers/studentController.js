import Student from '../models/Student.js';
import User from '../models/User.js';
import Attendance from '../models/Attendance.js';
import Result from '../models/Result.js';
import Fee from '../models/Fee.js';
import LibraryTransaction from '../models/LibraryTransaction.js';
import Application from '../models/Application.js';
import Assignment from '../models/Assignment.js';
import Exam from '../models/Exam.js';
import Notification from '../models/Notification.js';
import { createStudent as adminCreateStudent } from './adminStudentController.js';
import { extractCollegeId, getTenantFilter } from '../utils/tenantHelper.js';

export const getStudentMe = async (req, res) => {
  try {
    const { username, rollNo, userId } = req.query;
    const collegeId = extractCollegeId(req);

    let student = null;
    const baseFilter = collegeId ? { collegeId } : {};

    if (userId) {
      student = await Student.findOne({ user: userId, ...baseFilter });
    }

    if (!student && username) {
      const user = await User.findOne({ username: username.trim().toLowerCase(), ...baseFilter });
      if (user) {
        student = await Student.findOne({ user: user._id, ...baseFilter });
      }
    }

    if (!student && rollNo) {
      student = await Student.findOne({ rollNo: rollNo.trim(), ...baseFilter });
    }

    // Fallback: Return first student belonging to the tenant college
    if (!student) {
      student = await Student.findOne(baseFilter);
    }

    if (!student) {
      return res.status(404).json({ message: 'Student profile record not found for this college.' });
    }

    res.json(student);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching student profile', error: error.message });
  }
};

export const getStudentDashboard = async (req, res) => {
  try {
    const { rollNo, username, userId } = req.query;
    const collegeId = extractCollegeId(req);
    const tenantFilter = collegeId ? { collegeId } : {};

    let student = null;
    if (userId) {
      student = await Student.findOne({ user: userId, ...tenantFilter });
    }
    if (!student && username) {
      const u = await User.findOne({ username: username.trim().toLowerCase(), ...tenantFilter });
      if (u) student = await Student.findOne({ user: u._id, ...tenantFilter });
    }
    if (!student && rollNo) {
      student = await Student.findOne({ rollNo: rollNo.trim(), ...tenantFilter });
    }
    if (!student) {
      student = await Student.findOne(tenantFilter);
    }

    const currentRollNo = student?.rollNo || rollNo || 'IT-101';

    // 1. Attendance calculation (Tenant Scoped)
    const attendanceRecords = await Attendance.find({ rollNo: currentRollNo, ...tenantFilter });
    const presentCount = attendanceRecords.filter(a => a.status === 'Present').length;
    const calcPercentage = attendanceRecords.length > 0
      ? Number(((presentCount / attendanceRecords.length) * 100).toFixed(1))
      : 0.0;

    // 2. Pending fees (Tenant Scoped)
    const feeDoc = await Fee.findOne({ rollNo: currentRollNo, ...tenantFilter });
    const pendingFees = feeDoc ? feeDoc.pendingAmount : 0;

    // 3. Borrowed books (Tenant Scoped)
    const borrowedBooksCount = await LibraryTransaction.countDocuments({
      rollNo: currentRollNo,
      status: { $in: ['Issued', 'Overdue'] },
      ...tenantFilter
    });

    // 4. Pending applications (Tenant Scoped)
    const pendingAppsCount = await Application.countDocuments({
      rollNo: currentRollNo,
      status: { $in: ['Submitted', 'Under Review'] },
      ...tenantFilter
    });

    // 5. Unread notifications (Tenant Scoped)
    const unreadNotifsCount = await Notification.countDocuments({
      $or: [{ rollNo: currentRollNo }, { recipient: 'Student' }],
      isRead: false,
      ...tenantFilter
    });

    // 6. Upcoming exams & assignments (Tenant Scoped)
    const assignmentsCount = await Assignment.countDocuments(tenantFilter);
    const upcomingExamsCount = await Exam.countDocuments(tenantFilter);

    res.json({
      student,
      stats: {
        attendancePercentage: calcPercentage,
        pendingAssignments: assignmentsCount,
        upcomingExams: upcomingExamsCount,
        pendingFees,
        borrowedBooks: borrowedBooksCount,
        pendingApplications: pendingAppsCount,
        unreadNotifications: unreadNotifsCount
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching student dashboard metrics', error: error.message });
  }
};

// CRUD Methods
export const getStudents = async (req, res) => {
  try {
    const filter = getTenantFilter(req);
    const { department, course, semester, division } = req.query;

    if (department && department !== 'All' && department !== 'all') filter.department = department;
    if (course && course !== 'All' && course !== 'all') filter.course = course;
    if (semester && semester !== 'All' && semester !== 'all') filter.semester = semester;
    if (division && division !== 'All' && division !== 'all') filter.division = division;

    const students = await Student.find(filter).sort({ rollNo: 1 });
    res.json(students);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching students', error: error.message });
  }
};

export const getStudentById = async (req, res) => {
  try {
    const filter = getTenantFilter(req, { _id: req.params.id });
    const student = await Student.findOne(filter);
    if (!student) return res.status(404).json({ message: 'Student record not found or cross-college access denied.' });
    res.json(student);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching student', error: error.message });
  }
};

// Use adminCreateStudent workflow for tenant-scoped student creations
export const createStudent = adminCreateStudent;

export const updateStudent = async (req, res) => {
  try {
    const filter = getTenantFilter(req, { _id: req.params.id });
    const student = await Student.findOne(filter);
    if (!student) return res.status(404).json({ message: 'Student record not found or cross-college access denied.' });

    const updated = await Student.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: 'Error updating student', error: error.message });
  }
};

export const deleteStudent = async (req, res) => {
  try {
    const filter = getTenantFilter(req, { _id: req.params.id });
    const student = await Student.findOne(filter);
    if (!student) return res.status(404).json({ message: 'Student record not found or cross-college access denied.' });

    if (student.user) {
      await User.findByIdAndDelete(student.user);
    }
    await Student.findByIdAndDelete(req.params.id);

    res.json({ message: 'Student deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting student', error: error.message });
  }
};
