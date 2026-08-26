import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import Student from '../models/Student.js';
import Fee from '../models/Fee.js';
import { extractCollegeId, getTenantFilter } from '../utils/tenantHelper.js';

export const createStudent = async (req, res) => {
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
      parentName,
      parentContact,
      studentId,
      rollNo,
      admissionNumber,
      course,
      department,
      semester,
      division,
      academicYear,
      admissionYear,
      username,
      password,
      status,
      collegeId: bodyCollegeId
    } = req.body;

    const targetCollegeId = bodyCollegeId || extractCollegeId(req);

    if (!name || !name.trim()) {
      return res.status(400).json({ message: 'Full Name is required.' });
    }
    if (!rollNo || !rollNo.trim()) {
      return res.status(400).json({ message: 'Roll Number is required.' });
    }

    const cleanRollNo = rollNo.trim();
    const cleanStudentId = (studentId && studentId.trim()) ? studentId.trim() : `STU-${cleanRollNo.toUpperCase()}`;
    const rawUsername = (username && username.trim()) ? username.trim() : cleanRollNo;
    const cleanUsername = rawUsername.toLowerCase().replace(/[^a-z0-9_-]/g, '');
    const cleanPassword = (password && password.trim()) ? password.trim() : '1234';
    const selectedDept = department || 'Information Technology & Computer Science';

    const existingUser = await User.findOne({ username: cleanUsername, ...(targetCollegeId ? { collegeId: targetCollegeId } : {}) });
    if (existingUser) {
      return res.status(409).json({ message: `Username "${cleanUsername}" is already registered in this college.` });
    }

    const existingId = await Student.findOne({ studentId: cleanStudentId, ...(targetCollegeId ? { collegeId: targetCollegeId } : {}) });
    if (existingId) {
      return res.status(409).json({ message: `Student ID "${cleanStudentId}" already exists in this college.` });
    }

    const existingRoll = await Student.findOne({ rollNo: cleanRollNo, ...(targetCollegeId ? { collegeId: targetCollegeId } : {}) });
    if (existingRoll) {
      return res.status(409).json({ message: `Roll Number "${cleanRollNo}" is already registered in this college.` });
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(cleanPassword, salt);

    createdUser = new User({
      name: name.trim(),
      username: cleanUsername,
      passwordHash,
      role: 'student',
      collegeId: targetCollegeId,
      status: status || 'active',
      email: email ? email.trim() : '',
      phone: phone ? phone.trim() : '',
      department: selectedDept,
      rollNo: cleanRollNo
    });

    await createdUser.save();

    const newStudent = new Student({
      user: createdUser._id,
      collegeId: targetCollegeId,
      studentId: cleanStudentId,
      rollNo: cleanRollNo,
      admissionNumber: (admissionNumber && admissionNumber.trim()) ? admissionNumber.trim() : `ADM-${Date.now().toString().slice(-5)}`,
      name: name.trim(),
      dob: dob || '',
      gender: gender || 'Male',
      email: email ? email.trim() : '',
      phone: phone ? phone.trim() : '',
      address: address || '',
      city: city || '',
      state: state || 'Maharashtra',
      pincode: pincode || '',
      parentName: parentName || '',
      parentContact: parentContact || '',
      department: selectedDept,
      course: course || 'BSc IT',
      semester: semester || 'Semester V',
      division: division || 'A',
      academicYear: academicYear || '2026-2027',
      admissionYear: admissionYear || '2024'
    });

    await newStudent.save();

    const existingFee = await Fee.findOne({ rollNo: cleanRollNo, ...(targetCollegeId ? { collegeId: targetCollegeId } : {}) });
    if (!existingFee) {
      await Fee.create({
        rollNo: cleanRollNo,
        collegeId: targetCollegeId,
        studentName: name.trim(),
        course: course || 'BSc IT',
        semester: semester || 'Semester V',
        totalFees: 25000,
        paidAmount: 0,
        pendingAmount: 25000,
        paymentStatus: 'Pending'
      });
    }

    res.status(201).json({
      success: true,
      message: `Student account created successfully for ${newStudent.name}.`,
      student: {
        _id: newStudent._id,
        user: createdUser._id,
        collegeId: targetCollegeId,
        name: newStudent.name,
        studentId: newStudent.studentId,
        rollNo: newStudent.rollNo,
        username: createdUser.username,
        email: newStudent.email,
        phone: newStudent.phone,
        course: newStudent.course,
        department: newStudent.department,
        semester: newStudent.semester,
        role: 'student'
      }
    });
  } catch (error) {
    if (createdUser && createdUser._id) {
      await User.findByIdAndDelete(createdUser._id);
    }
    console.error('Error in createStudent controller:', error);
    res.status(500).json({ message: 'Error creating student record', error: error.message });
  }
};

export const getStudents = async (req, res) => {
  try {
    const filter = getTenantFilter(req);
    const { department, course, semester, division } = req.query;

    if (department && department !== 'All' && department !== 'all') filter.department = department;
    if (course && course !== 'All' && course !== 'all') filter.course = course;
    if (semester && semester !== 'All' && semester !== 'all') filter.semester = semester;
    if (division && division !== 'All' && division !== 'all') filter.division = division;

    const students = await Student.find(filter).populate('user', 'username status role').sort({ rollNo: 1 });
    res.json(students);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching students', error: error.message });
  }
};

export const updateStudent = async (req, res) => {
  try {
    const filter = getTenantFilter(req, { _id: req.params.id });
    const student = await Student.findOne(filter);
    if (!student) {
      return res.status(404).json({ message: 'Student record not found or cross-college access denied.' });
    }

    const updated = await Student.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (updated && updated.user) {
      await User.findByIdAndUpdate(updated.user, {
        name: updated.name,
        email: updated.email,
        phone: updated.phone,
        department: updated.department,
        rollNo: updated.rollNo
      });
    }
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: 'Error updating student', error: error.message });
  }
};

export const deleteStudent = async (req, res) => {
  try {
    const filter = getTenantFilter(req, { _id: req.params.id });
    const student = await Student.findOne(filter);
    if (!student) {
      return res.status(404).json({ message: 'Student record not found or cross-college access denied.' });
    }

    if (student.user) {
      await User.findByIdAndDelete(student.user);
    }
    await Student.findByIdAndDelete(req.params.id);

    res.json({ message: 'Student record and linked user account deleted successfully.' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting student', error: error.message });
  }
};
