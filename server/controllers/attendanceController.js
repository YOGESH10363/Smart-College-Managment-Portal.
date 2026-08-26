import Attendance from '../models/Attendance.js';
import Student from '../models/Student.js';
import { extractCollegeId, getTenantFilter } from '../utils/tenantHelper.js';

// Get all attendance records with filter options (Tenant Scoped)
export const getAttendance = async (req, res) => {
  try {
    const { department, course, semester, subject, date } = req.query;
    let query = getTenantFilter(req);

    if (department) query.department = department;
    if (course) query.course = course;
    if (semester) query.semester = semester;
    if (subject) query.subject = subject;
    if (date) query.date = date;

    const records = await Attendance.find(query).sort({ date: -1, rollNo: 1 });
    res.json(records);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching attendance records', error: error.message });
  }
};

// Post/Update Attendance (Single or Array) with upsert (prevents duplicates, Tenant Scoped)
export const markAttendance = async (req, res) => {
  try {
    const data = req.body;
    const recordsToProcess = Array.isArray(data) ? data : [data];
    const collegeId = extractCollegeId(req);

    const savedRecords = [];

    for (const item of recordsToProcess) {
      const { rollNo, studentName, subject, date, status, department, course, semester, division, collegeId: bodyCollegeId } = item;
      const targetCollegeId = bodyCollegeId || collegeId;

      if (!rollNo || !subject || !date || !status) {
        continue;
      }

      // Lookup student ObjectId (Tenant Scoped)
      const studentDoc = await Student.findOne({ rollNo: rollNo.trim(), ...(targetCollegeId ? { collegeId: targetCollegeId } : {}) });
      const studentObjId = studentDoc ? studentDoc._id : null;

      const filter = {
        rollNo: rollNo.trim(),
        subject: subject.trim(),
        date: date.trim(),
        ...(targetCollegeId ? { collegeId: targetCollegeId } : {})
      };

      const update = {
        student: studentObjId,
        collegeId: targetCollegeId,
        studentName: studentName || studentDoc?.name || 'Student',
        rollNo: rollNo.trim(),
        subject: subject.trim(),
        date: date.trim(),
        status: status,
        department: department || studentDoc?.department || 'Information Technology',
        course: course || studentDoc?.course || 'BSc IT',
        semester: semester || studentDoc?.semester || 'Semester V',
        division: division || studentDoc?.division || 'A'
      };

      const updatedRecord = await Attendance.findOneAndUpdate(filter, update, {
        upsert: true,
        new: true,
        setDefaultsOnInsert: true
      });

      savedRecords.push(updatedRecord);
    }

    res.status(201).json({
      message: 'Attendance recorded/updated successfully in MongoDB.',
      records: savedRecords
    });
  } catch (error) {
    res.status(500).json({ message: 'Error marking attendance', error: error.message });
  }
};

// Get attendance for specific student roll number (Tenant Scoped)
export const getStudentAttendance = async (req, res) => {
  try {
    const { rollNo } = req.params;
    const filter = getTenantFilter(req, { rollNo: rollNo.trim() });
    const records = await Attendance.find(filter).sort({ date: -1 });
    res.json(records);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching student attendance', error: error.message });
  }
};
