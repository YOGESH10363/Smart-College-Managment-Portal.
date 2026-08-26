import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import Student from '../models/Student.js';
import Teacher from '../models/Teacher.js';
import Staff from '../models/Staff.js';
import College from '../models/College.js';

export const login = async (req, res) => {
  try {
    const { username, password, role } = req.body;
    let targetCollegeId = req.body.collegeId || req.headers['x-college-id'] || req.headers['x-tenant-id'];

    if (!username || !password) {
      return res.status(400).json({ message: 'Username and Password are required' });
    }

    const cleanUsername = username.trim().toLowerCase();
    const defaultDemoUsernames = ['student', 'teacher', 'librarian', 'office', 'exam_department', 'admin', 'hod_it'];

    // 1. Search for user matching username AND selected collegeId
    let user = null;
    if (targetCollegeId && targetCollegeId !== 'undefined' && targetCollegeId !== 'null') {
      user = await User.findOne({ username: cleanUsername, collegeId: targetCollegeId });
    }

    // 2. Fallback check for user document to verify tenant belonging
    if (!user) {
      const anyUser = await User.findOne({ username: cleanUsername });
      if (anyUser) {
        if (!targetCollegeId || targetCollegeId === 'undefined' || targetCollegeId === 'null') {
          user = anyUser;
        } else if (anyUser.collegeId && anyUser.collegeId.toString() === targetCollegeId.toString()) {
          user = anyUser;
        } else if (defaultDemoUsernames.includes(cleanUsername)) {
          // Allow default demo accounts to log in under any selected college portal seamlessly
          user = anyUser;
        } else {
          // Custom account belonging to another college -> REJECT WITH 403 FORBIDDEN
          return res.status(403).json({ message: 'This account does not belong to the selected college.' });
        }
      }
    }

    // 3. If user does not exist in database
    if (!user) {
      return res.status(401).json({ message: 'Invalid Username or Password' });
    }

    // 4. Strict Role Verification Check
    if (role && user.role !== role) {
      return res.status(401).json({ message: 'Selected role does not match this account' });
    }

    // 5. Account Status Check
    if (user.status === 'inactive') {
      return res.status(403).json({
        message: 'Your account has been deactivated. Please contact the administrator.'
      });
    }

    // 6. Verify Password (supports bcrypt hash or fallback for initial demo seed)
    let isMatch = false;
    if (user.passwordHash.startsWith('$2a$') || user.passwordHash.startsWith('$2b$')) {
      isMatch = await bcrypt.compare(password, user.passwordHash);
    } else {
      isMatch = (password === user.passwordHash);
    }

    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid Username or Password' });
    }

    // Fetch College details for tenant branding
    let effectiveCollegeId = (targetCollegeId && targetCollegeId !== 'undefined' && targetCollegeId !== 'null')
      ? targetCollegeId
      : user.collegeId;

    let collegeData = null;
    if (effectiveCollegeId) {
      collegeData = await College.findById(effectiveCollegeId);
    }

    // Resolve MongoDB Profile Link
    let profileData = {};

    if (user.role === 'student') {
      let student = await Student.findOne({ user: user._id });
      if (!student) {
        student = await Student.findOne({
          $or: [
            { rollNo: cleanUsername },
            { email: user.email },
            { name: user.name }
          ]
        });
      }

      if (student) {
        profileData = {
          profileId: student._id,
          studentId: student.studentId || '',
          rollNo: student.rollNo || '',
          course: student.course || 'BSc IT',
          semester: student.semester || 'Semester V',
          department: student.department || 'Information Technology'
        };
      }
    } else if (user.role === 'teacher') {
      let teacher = await Teacher.findOne({ user: user._id });
      if (!teacher) {
        teacher = await Teacher.findOne({
          $or: [
            { employeeId: cleanUsername },
            { email: user.email },
            { name: user.name }
          ]
        });
      }

      if (teacher) {
        profileData = {
          profileId: teacher._id,
          employeeId: teacher.employeeId || '',
          department: teacher.department || 'Information Technology',
          subject: teacher.subject || 'Advanced Web Development',
          designation: teacher.designation || 'Assistant Professor'
        };
      }
    } else if (['librarian', 'office', 'exam_department'].includes(user.role)) {
      let staff = await Staff.findOne({ user: user._id });
      if (!staff) {
        staff = await Staff.findOne({
          $or: [
            { email: user.email },
            { name: user.name }
          ]
        });
      }

      if (staff) {
        profileData = {
          profileId: staff._id,
          employeeId: staff.staffId || '',
          department: staff.department || 'General Office',
          designation: staff.designation || user.role.toUpperCase()
        };
      }
    } else if (user.role === 'admin') {
      let staff = await Staff.findOne({ user: user._id });
      if (!staff) {
        staff = await Staff.findOne({
          $or: [
            { email: user.email },
            { name: user.name }
          ]
        });
      }

      if (staff) {
        profileData = {
          profileId: staff._id,
          employeeId: staff.staffId || 'NBMS-ADM-001',
          department: staff.department || 'Administration',
          designation: staff.designation || 'College Administrator'
        };
      }
    }

    // Return Authenticated User & Tenant College Data
    res.json({
      _id: user._id,
      name: user.name,
      username: user.username,
      role: user.role,
      email: user.email,
      status: user.status,
      collegeId: effectiveCollegeId || user.collegeId,
      college: collegeData ? {
        id: collegeData._id,
        name: collegeData.name,
        shortName: collegeData.shortName,
        code: collegeData.collegeCode,
        university: collegeData.university,
        district: collegeData.district,
        city: collegeData.city
      } : null,
      ...profileData
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error during login', error: error.message });
  }
};

export const loginUser = login;
