import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import Teacher from '../models/Teacher.js';
import { extractCollegeId, getTenantFilter } from '../utils/tenantHelper.js';

export const createTeacher = async (req, res) => {
  let createdUser = null;
  try {
    const {
      name,
      dob,
      gender,
      email,
      phone,
      address,
      city,
      state,
      pincode,
      employeeId,
      department,
      designation,
      subject,
      staffType,
      qualification,
      specialization,
      experience,
      joiningDate,
      employmentType,
      username,
      password,
      status,
      collegeId: bodyCollegeId
    } = req.body;

    const targetCollegeId = bodyCollegeId || extractCollegeId(req);

    if (!name || !name.trim()) {
      return res.status(400).json({ message: 'Full Name is required.' });
    }
    if (!employeeId || !employeeId.trim()) {
      return res.status(400).json({ message: 'Employee ID is required.' });
    }

    const cleanEmpId = employeeId.trim();
    const rawUsername = (username && username.trim()) ? username.trim() : cleanEmpId;
    const cleanUsername = rawUsername.toLowerCase().replace(/[^a-z0-9_-]/g, '');
    const cleanPassword = (password && password.trim()) ? password.trim() : '1234';
    const selectedDept = department || 'Information Technology & Computer Science';
    const cleanStaffType = (staffType && staffType.toLowerCase().includes('non')) ? 'non-teaching' : 'teaching';

    // 1. Check Duplicates (Tenant Scoped)
    const existingUser = await User.findOne({ username: cleanUsername, ...(targetCollegeId ? { collegeId: targetCollegeId } : {}) });
    if (existingUser) {
      return res.status(409).json({ message: `Username "${cleanUsername}" is already registered in this college.` });
    }

    const existingEmp = await Teacher.findOne({ employeeId: cleanEmpId, ...(targetCollegeId ? { collegeId: targetCollegeId } : {}) });
    if (existingEmp) {
      return res.status(409).json({ message: `Employee ID "${cleanEmpId}" already exists in this college.` });
    }

    // 2. Hash Password (bcrypt)
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(cleanPassword, salt);

    // 3. Create User Document in MongoDB with Tenant Isolation
    createdUser = new User({
      name: name.trim(),
      username: cleanUsername,
      passwordHash,
      role: 'teacher',
      collegeId: targetCollegeId,
      status: status || 'active',
      email: email ? email.trim() : '',
      phone: phone ? phone.trim() : '',
      department: selectedDept,
      staffType: cleanStaffType,
      employeeId: cleanEmpId
    });

    await createdUser.save();

    // 4. Create Linked Teacher Document in MongoDB with Tenant Isolation
    const newTeacher = new Teacher({
      user: createdUser._id,
      collegeId: targetCollegeId,
      employeeId: cleanEmpId,
      name: name.trim(),
      dob: dob || '',
      gender: gender || 'Female',
      email: email ? email.trim() : '',
      phone: phone ? phone.trim() : '',
      address: address || '',
      city: city || '',
      state: state || 'Maharashtra',
      pincode: pincode || '',
      department: selectedDept,
      designation: designation || 'Assistant Professor',
      subject: subject || 'Advanced Web Development',
      staffType: cleanStaffType,
      qualification: qualification || 'M.Sc. IT',
      specialization: specialization || 'Full Stack Software Development',
      experience: experience || '5 Years',
      joiningDate: joiningDate || new Date().toISOString().split('T')[0],
      employmentType: employmentType || 'Permanent'
    });

    await newTeacher.save();

    res.status(201).json({
      success: true,
      message: 'Teacher account created successfully.',
      teacher: {
        _id: newTeacher._id,
        user: createdUser._id,
        collegeId: targetCollegeId,
        name: newTeacher.name,
        employeeId: newTeacher.employeeId,
        username: createdUser.username,
        staffType: newTeacher.staffType,
        department: newTeacher.department,
        role: 'teacher'
      }
    });
  } catch (error) {
    if (createdUser && createdUser._id) {
      await User.findByIdAndDelete(createdUser._id);
    }
    console.error('Error creating teacher:', error);
    res.status(500).json({ message: 'Error creating teacher record', error: error.message });
  }
};

export const getTeachers = async (req, res) => {
  try {
    const filter = getTenantFilter(req);
    const teachers = await Teacher.find(filter).populate('user', 'username status role').sort({ createdAt: -1 });
    res.json(teachers);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching teachers', error: error.message });
  }
};

export const updateTeacher = async (req, res) => {
  try {
    const filter = getTenantFilter(req, { _id: req.params.id });
    const teacher = await Teacher.findOne(filter);
    if (!teacher) {
      return res.status(404).json({ message: 'Teacher record not found or cross-college access denied.' });
    }

    const updated = await Teacher.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (updated && updated.user) {
      await User.findByIdAndUpdate(updated.user, {
        name: updated.name,
        email: updated.email,
        phone: updated.phone,
        department: updated.department,
        staffType: updated.staffType,
        employeeId: updated.employeeId
      });
    }
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: 'Error updating teacher', error: error.message });
  }
};

export const deleteTeacher = async (req, res) => {
  try {
    const filter = getTenantFilter(req, { _id: req.params.id });
    const teacher = await Teacher.findOne(filter);
    if (!teacher) {
      return res.status(404).json({ message: 'Teacher record not found or cross-college access denied.' });
    }

    if (teacher.user) {
      await User.findByIdAndDelete(teacher.user);
    }
    await Teacher.findByIdAndDelete(req.params.id);

    res.json({ message: 'Teacher record deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting teacher', error: error.message });
  }
};
