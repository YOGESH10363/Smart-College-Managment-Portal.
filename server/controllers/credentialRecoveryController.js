import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import Student from '../models/Student.js';
import Teacher from '../models/Teacher.js';
import Staff from '../models/Staff.js';
import CredentialRecovery from '../models/CredentialRecovery.js';
import { extractCollegeId, getTenantFilter, verifyTenantAccess } from '../utils/tenantHelper.js';

export const forgotUsername = async (req, res) => {
  try {
    const { email, identifier, role, collegeId: bodyCollegeId } = req.body;
    const targetCollegeId = bodyCollegeId || extractCollegeId(req);

    if (!email || !identifier) {
      return res.status(400).json({ message: 'Registered Email and Student ID / Employee ID are required.' });
    }

    let foundProfile = null;
    let foundRole = role || 'student';
    const tenantFilter = targetCollegeId ? { collegeId: targetCollegeId } : {};

    const student = await Student.findOne({ email: email.trim(), studentId: identifier.trim(), ...tenantFilter });
    if (student) {
      foundProfile = student;
      foundRole = 'student';
    } else {
      const teacher = await Teacher.findOne({ email: email.trim(), employeeId: identifier.trim(), ...tenantFilter });
      if (teacher) {
        foundProfile = teacher;
        foundRole = 'teacher';
      } else {
        const staff = await Staff.findOne({ email: email.trim(), staffId: identifier.trim(), ...tenantFilter });
        if (staff) {
          foundProfile = staff;
          foundRole = 'office';
        }
      }
    }

    if (!foundProfile) {
      return res.status(404).json({ message: 'No matching account found with provided Email and ID for this college.' });
    }

    const requestId = `REC-${Date.now().toString().slice(-6)}`;
    const newReq = new CredentialRecovery({
      requestId,
      collegeId: targetCollegeId || foundProfile.collegeId,
      rollNo: foundProfile.rollNo || '',
      employeeId: foundProfile.employeeId || foundProfile.staffId || '',
      email: email.trim(),
      role: foundRole,
      requestType: 'Forgot Username',
      status: 'Pending',
      response: 'Account verified. Request logged for Admin review.'
    });

    await newReq.save();

    res.json({
      message: 'Account verified! Recovery request submitted to Admin. Please contact college office or wait for Admin approval.',
      requestId
    });
  } catch (error) {
    res.status(500).json({ message: 'Error processing username recovery', error: error.message });
  }
};

export const forgotPassword = async (req, res) => {
  try {
    const { username, email, collegeId: bodyCollegeId } = req.body;
    const targetCollegeId = bodyCollegeId || extractCollegeId(req);

    if (!username || !email) {
      return res.status(400).json({ message: 'Username and Registered Email are required.' });
    }

    const tenantFilter = targetCollegeId ? { collegeId: targetCollegeId } : {};
    const user = await User.findOne({ username: username.trim().toLowerCase(), email: email.trim(), ...tenantFilter });
    if (!user) {
      return res.status(404).json({ message: 'No account found matching the Username and Email in this college.' });
    }

    const requestId = `RST-${Date.now().toString().slice(-6)}`;
    const newReq = new CredentialRecovery({
      requestId,
      collegeId: targetCollegeId || user.collegeId,
      username: user.username,
      email: user.email,
      role: user.role,
      requestType: 'Forgot Password',
      status: 'Pending',
      response: 'Password reset request submitted for Admin approval.'
    });

    await newReq.save();

    res.json({
      message: 'Password reset request submitted successfully to College Admin!',
      requestId
    });
  } catch (error) {
    res.status(500).json({ message: 'Error requesting password reset', error: error.message });
  }
};

export const getRecoveryRequests = async (req, res) => {
  try {
    const filter = getTenantFilter(req);
    const requests = await CredentialRecovery.find(filter).sort({ createdAt: -1 });
    res.json(requests);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching recovery requests', error: error.message });
  }
};

export const approveRecoveryRequest = async (req, res) => {
  try {
    const { status, newPassword, adminResponse } = req.body;
    const reqDoc = await CredentialRecovery.findById(req.params.id);

    if (!reqDoc) {
      return res.status(404).json({ message: 'Recovery request not found.' });
    }
    if (!verifyTenantAccess(reqDoc, req, res)) return;

    reqDoc.status = status || 'Approved';
    if (adminResponse) reqDoc.response = adminResponse;

    if (status === 'Approved' && newPassword && reqDoc.username) {
      const user = await User.findOne({ username: reqDoc.username, ...(reqDoc.collegeId ? { collegeId: reqDoc.collegeId } : {}) });
      if (user) {
        const salt = await bcrypt.genSalt(10);
        user.passwordHash = await bcrypt.hash(newPassword, salt);
        await user.save();
        reqDoc.response = `Approved. Password updated by Admin.`;
      }
    }

    await reqDoc.save();
    res.json({ message: `Recovery request marked as ${reqDoc.status}`, reqDoc });
  } catch (error) {
    res.status(500).json({ message: 'Error approving recovery request', error: error.message });
  }
};

export const changePassword = async (req, res) => {
  try {
    const { username, currentPassword, newPassword, collegeId: bodyCollegeId } = req.body;
    const targetCollegeId = bodyCollegeId || extractCollegeId(req);

    if (!username || !currentPassword || !newPassword) {
      return res.status(400).json({ message: 'Username, Current Password, and New Password are required.' });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({ message: 'New password must contain at least 6 characters.' });
    }

    const tenantFilter = targetCollegeId ? { collegeId: targetCollegeId } : {};
    const user = await User.findOne({ username: username.trim().toLowerCase(), ...tenantFilter });
    if (!user) {
      return res.status(404).json({ message: 'User not found in this college.' });
    }

    let isMatch = false;
    if (user.passwordHash.startsWith('$2a$') || user.passwordHash.startsWith('$2b$')) {
      isMatch = await bcrypt.compare(currentPassword, user.passwordHash);
    } else {
      isMatch = (currentPassword === user.passwordHash);
    }

    if (!isMatch) {
      return res.status(400).json({ message: 'Current password is incorrect.' });
    }

    const salt = await bcrypt.genSalt(10);
    user.passwordHash = await bcrypt.hash(newPassword, salt);
    await user.save();

    res.json({ message: 'Password changed successfully! Please use your new password next time.' });
  } catch (error) {
    res.status(500).json({ message: 'Error changing password', error: error.message });
  }
};
