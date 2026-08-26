import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import Student from '../models/Student.js';
import Teacher from '../models/Teacher.js';
import Staff from '../models/Staff.js';
import Fee from '../models/Fee.js';
import { extractCollegeId, getTenantFilter } from '../utils/tenantHelper.js';

export const getUsers = async (req, res) => {
  try {
    const { role, search } = req.query;
    const filter = getTenantFilter(req);

    if (role && role !== 'all') {
      filter.role = role;
    }

    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { username: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }

    const users = await User.find(filter).select('-passwordHash').sort({ createdAt: -1 }).lean();

    // Populate student/teacher/staff profile details for each user (Tenant Scoped)
    const populatedUsers = await Promise.all(users.map(async (u) => {
      let profile = null;
      if (u.role === 'student') {
        profile = await Student.findOne({ user: u._id }).lean();
      } else if (u.role === 'teacher') {
        profile = await Teacher.findOne({ user: u._id }).lean();
      }
      return {
        ...u,
        studentId: profile?.studentId || u.studentId || '',
        rollNo: profile?.rollNo || u.rollNo || '',
        employeeId: profile?.employeeId || u.employeeId || '',
        course: profile?.course || 'BSc IT',
        semester: profile?.semester || 'Semester V',
        division: profile?.division || 'A',
        department: profile?.department || u.department || 'Information Technology & Computer Science',
        staffType: profile?.staffType || u.staffType || 'teaching',
        subject: profile?.subject || '',
        profileId: profile?._id || null
      };
    }));

    res.json(populatedUsers);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching users', error: error.message });
  }
};

export const createUser = async (req, res) => {
  try {
    const {
      name,
      email,
      phone,
      role,
      username,
      password,
      status,
      department,
      staffType,
      studentId,
      rollNo,
      course,
      semester,
      division,
      employeeId,
      designation,
      subject,
      collegeId: bodyCollegeId
    } = req.body;

    const targetCollegeId = bodyCollegeId || extractCollegeId(req);

    if (!name || !role || !username || !password) {
      return res.status(400).json({ message: 'Name, Role, Username, and Password are required.' });
    }

    const cleanUsername = username.trim().toLowerCase();
    const existing = await User.findOne({ username: cleanUsername, ...(targetCollegeId ? { collegeId: targetCollegeId } : {}) });
    if (existing) {
      return res.status(409).json({ message: `Username "${cleanUsername}" already exists in this college.` });
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);
    const selectedDept = department || 'Information Technology & Computer Science';

    const newUser = new User({
      name,
      username: cleanUsername,
      passwordHash,
      role,
      collegeId: targetCollegeId,
      status: status || 'active',
      email: email || '',
      phone: phone || '',
      department: selectedDept,
      staffType: staffType || 'teaching',
      rollNo: rollNo || '',
      employeeId: employeeId || ''
    });

    const savedUser = await newUser.save();

    if (role === 'student') {
      const studentRoll = rollNo || `STU-${Date.now().toString().slice(-4)}`;
      const cleanStudentId = studentId || `STU-${studentRoll.toUpperCase()}`;
      await Student.create({
        user: savedUser._id,
        collegeId: targetCollegeId,
        name,
        rollNo: studentRoll,
        studentId: cleanStudentId,
        course: course || 'BSc IT',
        semester: semester || 'Semester V',
        division: division || 'A',
        email: email || '',
        phone: phone || '',
        department: selectedDept
      });

      await Fee.create({
        rollNo: studentRoll,
        collegeId: targetCollegeId,
        studentName: name,
        course: course || 'BSc IT',
        semester: semester || 'Semester V',
        totalFees: 25000,
        paidAmount: 0,
        pendingAmount: 25000,
        paymentStatus: 'Pending'
      });
    } else if (role === 'teacher') {
      await Teacher.create({
        user: savedUser._id,
        collegeId: targetCollegeId,
        employeeId: employeeId || `EMP-${Date.now().toString().slice(-4)}`,
        name,
        email: email || '',
        phone: phone || '',
        department: selectedDept,
        subject: subject || 'General Web Development',
        staffType: staffType || 'teaching'
      });
    }

    res.status(201).json({
      message: 'User created successfully.',
      user: {
        _id: savedUser._id,
        name: savedUser.name,
        username: savedUser.username,
        role: savedUser.role,
        collegeId: targetCollegeId,
        status: savedUser.status
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Error creating user account', error: error.message });
  }
};

export const updateUser = async (req, res) => {
  try {
    const filter = getTenantFilter(req, { _id: req.params.id });
    const user = await User.findOne(filter);
    if (!user) return res.status(404).json({ message: 'User not found or cross-college access denied.' });

    const {
      name,
      email,
      phone,
      status,
      role,
      department,
      staffType,
      studentId,
      rollNo,
      course,
      semester,
      division,
      employeeId,
      subject
    } = req.body;

    if (name) user.name = name;
    if (email !== undefined) user.email = email;
    if (phone !== undefined) user.phone = phone;
    if (status) user.status = status;
    if (role) user.role = role;
    if (department) user.department = department;
    if (staffType) user.staffType = staffType;
    if (rollNo) user.rollNo = rollNo;
    if (employeeId) user.employeeId = employeeId;

    await user.save();

    // Also update linked Student or Teacher document
    if (user.role === 'student') {
      await Student.findOneAndUpdate(
        { user: user._id },
        {
          name: user.name,
          email: user.email,
          phone: user.phone,
          department: user.department,
          ...(studentId && { studentId }),
          ...(rollNo && { rollNo }),
          ...(course && { course }),
          ...(semester && { semester }),
          ...(division && { division })
        },
        { new: true, upsert: false }
      );
    } else if (user.role === 'teacher') {
      await Teacher.findOneAndUpdate(
        { user: user._id },
        {
          name: user.name,
          email: user.email,
          phone: user.phone,
          department: user.department,
          staffType: user.staffType,
          ...(employeeId && { employeeId }),
          ...(subject && { subject })
        },
        { new: true, upsert: false }
      );
    }

    res.json({ message: 'User details updated successfully in MongoDB', user });
  } catch (error) {
    res.status(500).json({ message: 'Error updating user', error: error.message });
  }
};

export const toggleUserStatus = async (req, res) => {
  try {
    const filter = getTenantFilter(req, { _id: req.params.id });
    const user = await User.findOne(filter);
    if (!user) return res.status(404).json({ message: 'User not found or cross-college access denied.' });

    user.status = user.status === 'active' ? 'inactive' : 'active';
    await user.save();

    res.json({ message: `User status changed to ${user.status}`, status: user.status });
  } catch (error) {
    res.status(500).json({ message: 'Error toggling user status', error: error.message });
  }
};

export const resetPassword = async (req, res) => {
  try {
    const filter = getTenantFilter(req, { _id: req.params.id });
    const user = await User.findOne(filter);
    if (!user) return res.status(404).json({ message: 'User not found or cross-college access denied.' });

    const { newPassword } = req.body;
    if (!newPassword || newPassword.length < 4) {
      return res.status(400).json({ message: 'New password must contain at least 4 characters.' });
    }

    const salt = await bcrypt.genSalt(10);
    user.passwordHash = await bcrypt.hash(newPassword, salt);
    await user.save();

    res.json({ message: `Password for ${user.username} reset successfully!` });
  } catch (error) {
    res.status(500).json({ message: 'Error resetting password', error: error.message });
  }
};

export const deleteUser = async (req, res) => {
  try {
    const filter = getTenantFilter(req, { _id: req.params.id });
    const user = await User.findOne(filter);
    if (!user) return res.status(404).json({ message: 'User not found or cross-college access denied.' });

    if (user.role === 'student') await Student.findOneAndDelete({ user: user._id });
    if (user.role === 'teacher') await Teacher.findOneAndDelete({ user: user._id });
    await User.findByIdAndDelete(req.params.id);

    res.json({ message: 'User account removed' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting user', error: error.message });
  }
};
