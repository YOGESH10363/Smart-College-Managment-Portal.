import Student from '../models/Student.js';
import Teacher from '../models/Teacher.js';
import Staff from '../models/Staff.js';
import Department from '../models/Department.js';
import Book from '../models/Book.js';
import LibraryTransaction from '../models/LibraryTransaction.js';
import Application from '../models/Application.js';
import Notice from '../models/Notice.js';
import Assignment from '../models/Assignment.js';
import Fee from '../models/Fee.js';
import { getTenantFilter } from '../utils/tenantHelper.js';

export const getDashboardStats = async (req, res) => {
  try {
    const filter = getTenantFilter(req);

    const totalStudents = await Student.countDocuments(filter);
    const totalTeachers = await Teacher.countDocuments(filter);
    const totalStaff = await Staff.countDocuments(filter);
    const totalDepartments = await Department.countDocuments(filter);
    const totalBooks = await Book.countDocuments(filter);
    const issuedBooks = await LibraryTransaction.countDocuments({ ...filter, status: 'Issued' });
    const pendingApplications = await Application.countDocuments({ ...filter, status: 'Submitted' });
    const totalNotices = await Notice.countDocuments(filter);
    const pendingAssignments = await Assignment.countDocuments(filter);

    const feeRecords = await Fee.find(filter);
    const pendingFeesTotal = feeRecords.reduce((acc, curr) => acc + (curr.pendingAmount || 0), 0);

    res.json({
      totalStudents,
      totalTeachers,
      totalStaff,
      totalDepartments: totalDepartments || 7,
      totalCourses: 4,
      totalBooks,
      issuedBooks,
      pendingApplications,
      pendingFeesTotal,
      totalNotices,
      pendingAssignments
    });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching dashboard stats', error: error.message });
  }
};
