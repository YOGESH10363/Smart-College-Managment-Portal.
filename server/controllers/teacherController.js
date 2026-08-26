import Teacher from '../models/Teacher.js';
import User from '../models/User.js';
import Student from '../models/Student.js';
import Note from '../models/Note.js';
import Assignment from '../models/Assignment.js';
import Result from '../models/Result.js';
import { extractCollegeId, getTenantFilter } from '../utils/tenantHelper.js';

export const getTeacherMe = async (req, res) => {
  try {
    const { username, employeeId, userId } = req.query;
    const collegeId = extractCollegeId(req);
    const tenantFilter = collegeId ? { collegeId } : {};

    let teacher = null;

    if (userId) {
      teacher = await Teacher.findOne({ user: userId, ...tenantFilter });
    }

    if (!teacher && username) {
      const user = await User.findOne({ username: username.trim().toLowerCase(), ...tenantFilter });
      if (user) {
        teacher = await Teacher.findOne({ user: user._id, ...tenantFilter });
      }
    }

    if (!teacher && employeeId) {
      teacher = await Teacher.findOne({ employeeId: employeeId.trim(), ...tenantFilter });
    }

    if (!teacher) {
      teacher = await Teacher.findOne(tenantFilter);
    }

    if (!teacher) {
      return res.status(404).json({ message: 'Teacher profile record not found for this college.' });
    }

    res.json(teacher);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching teacher profile', error: error.message });
  }
};

export const getTeacherDashboard = async (req, res) => {
  try {
    const { employeeId, username, userId } = req.query;
    const collegeId = extractCollegeId(req);
    const tenantFilter = collegeId ? { collegeId } : {};

    let teacher = null;
    if (userId) {
      teacher = await Teacher.findOne({ user: userId, ...tenantFilter });
    }
    if (!teacher && username) {
      const u = await User.findOne({ username: username.trim().toLowerCase(), ...tenantFilter });
      if (u) teacher = await Teacher.findOne({ user: u._id, ...tenantFilter });
    }
    if (!teacher && employeeId) {
      teacher = await Teacher.findOne({ employeeId: employeeId.trim(), ...tenantFilter });
    }
    if (!teacher) {
      teacher = await Teacher.findOne(tenantFilter);
    }

    const department = teacher?.department || 'Information Technology';

    const totalStudents = await Student.countDocuments({ department, ...tenantFilter });
    const uploadedNotes = await Note.countDocuments(tenantFilter);
    const createdAssignments = await Assignment.countDocuments(tenantFilter);
    const pendingResults = await Result.countDocuments({ status: 'Draft', ...tenantFilter });

    res.json({
      teacher,
      stats: {
        totalStudents,
        uploadedNotes,
        createdAssignments,
        pendingResults
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching teacher dashboard metrics', error: error.message });
  }
};

// CRUD Methods
export const getTeachers = async (req, res) => {
  try {
    const filter = getTenantFilter(req);
    const teachers = await Teacher.find(filter).sort({ createdAt: -1 });
    res.json(teachers);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching teachers', error: error.message });
  }
};

export const getTeacherById = async (req, res) => {
  try {
    const filter = getTenantFilter(req, { _id: req.params.id });
    const teacher = await Teacher.findOne(filter);
    if (!teacher) return res.status(404).json({ message: 'Teacher not found or cross-college access denied.' });
    res.json(teacher);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching teacher', error: error.message });
  }
};

export const createTeacher = async (req, res) => {
  try {
    const collegeId = extractCollegeId(req);
    const newTeacher = new Teacher({ ...req.body, ...(collegeId ? { collegeId } : {}) });
    const saved = await newTeacher.save();
    res.status(201).json(saved);
  } catch (error) {
    res.status(500).json({ message: 'Error creating teacher', error: error.message });
  }
};

export const updateTeacher = async (req, res) => {
  try {
    const filter = getTenantFilter(req, { _id: req.params.id });
    const teacher = await Teacher.findOne(filter);
    if (!teacher) return res.status(404).json({ message: 'Teacher not found or cross-college access denied.' });

    const updated = await Teacher.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: 'Error updating teacher', error: error.message });
  }
};

export const deleteTeacher = async (req, res) => {
  try {
    const filter = getTenantFilter(req, { _id: req.params.id });
    const teacher = await Teacher.findOne(filter);
    if (!teacher) return res.status(404).json({ message: 'Teacher not found or cross-college access denied.' });

    await Teacher.findByIdAndDelete(req.params.id);
    res.json({ message: 'Teacher deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting teacher', error: error.message });
  }
};
