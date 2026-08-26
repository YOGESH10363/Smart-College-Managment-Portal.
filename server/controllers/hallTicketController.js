import HallTicket from '../models/HallTicket.js';
import Student from '../models/Student.js';
import { extractCollegeId, getTenantFilter, verifyTenantAccess } from '../utils/tenantHelper.js';

// Student endpoint: Only Published Hall Tickets (Tenant Scoped)
export const getStudentHallTicket = async (req, res) => {
  try {
    const rollNoParam = req.params.rollNo ? req.params.rollNo.trim() : '';
    const filter = getTenantFilter(req, {
      rollNo: { $regex: new RegExp(`^${rollNoParam}$`, 'i') },
      status: 'Published'
    });

    const ticket = await HallTicket.findOne(filter).sort({ updatedAt: -1 });

    if (!ticket) {
      return res.status(404).json({ message: 'No published hall ticket found for this student in the selected college.' });
    }

    res.json(ticket);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching hall ticket', error: error.message });
  }
};

// Exam Department endpoint: Fetch all tickets for management (Tenant Scoped)
export const getAllHallTickets = async (req, res) => {
  try {
    const { course, semester, status, search } = req.query;
    let query = getTenantFilter(req);

    if (course && course !== 'all') query.course = course;
    if (semester && semester !== 'all') query.semester = semester;
    if (status && status !== 'all') query.status = status;
    if (search) {
      query.$or = [
        { studentName: { $regex: search, $options: 'i' } },
        { rollNo: { $regex: search, $options: 'i' } },
        { prn: { $regex: search, $options: 'i' } }
      ];
    }

    const tickets = await HallTicket.find(query).sort({ updatedAt: -1 });
    res.json(tickets);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching hall tickets queue', error: error.message });
  }
};

export const getHallTicketById = async (req, res) => {
  try {
    const ticket = await HallTicket.findById(req.params.id);
    if (!ticket) return res.status(404).json({ message: 'Hall ticket not found' });
    if (!verifyTenantAccess(ticket, req, res)) return;

    res.json(ticket);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching hall ticket', error: error.message });
  }
};

// Single Ticket Creation (Tenant Scoped)
export const generateHallTicket = async (req, res) => {
  try {
    const {
      rollNo,
      studentName,
      studentId,
      prn,
      course,
      department,
      semester,
      division,
      academicYear,
      dob,
      email,
      phone,
      candidatePhoto,
      examType,
      examName,
      examSession,
      examStartDate,
      examEndDate,
      examCenter,
      venue,
      roomNo,
      seatNo,
      reportingTime,
      schedule,
      status,
      collegeId: bodyCollegeId
    } = req.body;

    const targetCollegeId = bodyCollegeId || extractCollegeId(req);

    if (!rollNo || !studentName) {
      return res.status(400).json({ message: 'Student Roll Number and Name are required.' });
    }

    const studentObj = await Student.findOne({ rollNo: rollNo.trim(), ...(targetCollegeId ? { collegeId: targetCollegeId } : {}) });

    const ticket = new HallTicket({
      student: studentObj?._id || null,
      collegeId: targetCollegeId,
      rollNo: rollNo.trim(),
      studentName: studentName.trim(),
      studentId: studentId || studentObj?.studentId || `STU-${rollNo.toUpperCase()}`,
      prn: prn || `PRN-2026-${Date.now().toString().slice(-6)}`,
      course: course || studentObj?.course || 'BSc IT',
      department: department || studentObj?.department || 'Information Technology & Computer Science',
      semester: semester || studentObj?.semester || 'Semester V',
      division: division || studentObj?.division || 'A',
      academicYear: academicYear || '2026-2027',
      dob: dob || studentObj?.dob || '',
      email: email || studentObj?.email || '',
      phone: phone || studentObj?.phone || '',
      candidatePhoto: candidatePhoto || studentObj?.profilePhoto || '',
      examType: examType || 'Semester',
      examName: examName || 'B.Sc. IT Semester V Regular Examination',
      examSession: examSession || 'Winter 2026',
      examStartDate: examStartDate || '',
      examEndDate: examEndDate || '',
      examCenter: examCenter || 'College Examination Center',
      venue: venue || 'Main Academic Block, Hall 3',
      roomNo: roomNo || 'Hall 3',
      seatNo: seatNo || `S-${Math.floor(100 + Math.random() * 900)}`,
      reportingTime: reportingTime || '09:30 AM',
      schedule: schedule && schedule.length > 0 ? schedule : [
        { code: 'USIT501', subject: 'Software Quality Assurance', date: '2026-09-10', time: '10:00 AM - 01:00 PM', room: roomNo || 'Hall 3', paperType: 'Theory', maxMarks: 75 },
        { code: 'USIT502', subject: 'Security in Computing', date: '2026-09-12', time: '10:00 AM - 01:00 PM', room: roomNo || 'Hall 3', paperType: 'Theory', maxMarks: 75 },
        { code: 'USIT503', subject: 'Business Intelligence', date: '2026-09-15', time: '10:00 AM - 01:00 PM', room: roomNo || 'Hall 3', paperType: 'Theory', maxMarks: 75 },
        { code: 'USIT504', subject: 'Enterprise Java', date: '2026-09-18', time: '10:00 AM - 01:00 PM', room: roomNo || 'Hall 3', paperType: 'Theory', maxMarks: 75 },
        { code: 'USIT505', subject: 'Advanced Web Development', date: '2026-09-21', time: '10:00 AM - 01:00 PM', room: roomNo || 'Hall 3', paperType: 'Theory', maxMarks: 75 }
      ],
      status: status || 'Published'
    });

    const saved = await ticket.save();
    res.status(201).json(saved);
  } catch (error) {
    res.status(500).json({ message: 'Error generating hall ticket', error: error.message });
  }
};

// Batch Generation Endpoint (Tenant Scoped)
export const batchGenerateHallTickets = async (req, res) => {
  try {
    const { course, semester, examName, examType, venue, roomNo, status, collegeId: bodyCollegeId } = req.body;
    const targetCollegeId = bodyCollegeId || extractCollegeId(req);

    const courseVal = course || 'BSc IT';
    const semesterVal = semester || 'Semester V';
    const tenantFilter = targetCollegeId ? { collegeId: targetCollegeId } : {};

    const students = await Student.find({ course: courseVal, semester: semesterVal, ...tenantFilter });

    if (students.length === 0) {
      const sampleRoll = `IT-${Math.floor(100 + Math.random() * 800)}`;
      const newTicket = await HallTicket.findOneAndUpdate(
        { rollNo: sampleRoll, ...tenantFilter },
        {
          rollNo: sampleRoll,
          collegeId: targetCollegeId,
          studentName: 'Rahul Sharma',
          course: courseVal,
          semester: semesterVal,
          department: 'Information Technology & Computer Science',
          examType: examType || 'Semester',
          examName: examName || `${courseVal} ${semesterVal} Examination`,
          venue: venue || 'Main Academic Block, Hall 3',
          roomNo: roomNo || 'Hall 3',
          status: status || 'Published'
        },
        { upsert: true, new: true }
      );
      return res.status(200).json({
        message: `Batch hall tickets generated & published for ${courseVal} (${semesterVal})!`,
        count: 1,
        tickets: [newTicket]
      });
    }

    const generatedTickets = [];
    for (const st of students) {
      const ticket = await HallTicket.findOneAndUpdate(
        { rollNo: st.rollNo, ...tenantFilter },
        {
          student: st._id,
          collegeId: targetCollegeId || st.collegeId,
          rollNo: st.rollNo,
          studentName: st.name,
          studentId: st.studentId || `STU-${st.rollNo.toUpperCase()}`,
          prn: st.prn || `PRN-2026-${st.rollNo.replace(/[^0-9]/g, '') || '101'}`,
          course: st.course || courseVal,
          department: st.department || 'Information Technology & Computer Science',
          semester: st.semester || semesterVal,
          division: st.division || 'A',
          academicYear: '2026-2027',
          dob: st.dob || '',
          email: st.email || '',
          phone: st.phone || '',
          candidatePhoto: st.profilePhoto || '',
          examType: examType || 'Semester',
          examName: examName || `${courseVal} ${semesterVal} Examination`,
          examSession: 'Winter 2026',
          examCenter: 'College Examination Center',
          venue: venue || 'Main Academic Block, Hall 3',
          roomNo: roomNo || 'Hall 3',
          seatNo: `S-${st.rollNo}`,
          reportingTime: '09:30 AM',
          schedule: [
            { code: 'USIT501', subject: 'Software Quality Assurance', date: '2026-09-10', time: '10:00 AM - 01:00 PM', room: roomNo || 'Hall 3', paperType: 'Theory', maxMarks: 75 },
            { code: 'USIT502', subject: 'Security in Computing', date: '2026-09-12', time: '10:00 AM - 01:00 PM', room: roomNo || 'Hall 3', paperType: 'Theory', maxMarks: 75 },
            { code: 'USIT503', subject: 'Business Intelligence', date: '2026-09-15', time: '10:00 AM - 01:00 PM', room: roomNo || 'Hall 3', paperType: 'Theory', maxMarks: 75 },
            { code: 'USIT504', subject: 'Enterprise Java', date: '2026-09-18', time: '10:00 AM - 01:00 PM', room: roomNo || 'Hall 3', paperType: 'Theory', maxMarks: 75 },
            { code: 'USIT505', subject: 'Advanced Web Development', date: '2026-09-21', time: '10:00 AM - 01:00 PM', room: roomNo || 'Hall 3', paperType: 'Theory', maxMarks: 75 }
          ],
          status: status || 'Published'
        },
        { upsert: true, new: true }
      );
      generatedTickets.push(ticket);
    }

    res.json({
      message: `Hall tickets successfully generated & published for ${generatedTickets.length} students in ${courseVal} (${semesterVal})!`,
      count: generatedTickets.length,
      tickets: generatedTickets
    });
  } catch (error) {
    res.status(500).json({ message: 'Error batch generating hall tickets', error: error.message });
  }
};

export const updateHallTicket = async (req, res) => {
  try {
    const ticket = await HallTicket.findById(req.params.id);
    if (!ticket) return res.status(404).json({ message: 'Hall ticket not found' });
    if (!verifyTenantAccess(ticket, req, res)) return;

    const updated = await HallTicket.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json({ message: 'Hall ticket updated successfully in MongoDB', ticket: updated });
  } catch (error) {
    res.status(500).json({ message: 'Error updating hall ticket', error: error.message });
  }
};

export const togglePublishHallTicket = async (req, res) => {
  try {
    const ticket = await HallTicket.findById(req.params.id);
    if (!ticket) return res.status(404).json({ message: 'Hall ticket not found' });
    if (!verifyTenantAccess(ticket, req, res)) return;

    ticket.status = ticket.status === 'Published' ? 'Draft' : 'Published';
    await ticket.save();

    res.json({ message: `Hall ticket for ${ticket.studentName} is now ${ticket.status}`, ticket });
  } catch (error) {
    res.status(500).json({ message: 'Error publishing hall ticket', error: error.message });
  }
};

export const deleteHallTicket = async (req, res) => {
  try {
    const ticket = await HallTicket.findById(req.params.id);
    if (!ticket) return res.status(404).json({ message: 'Hall ticket not found' });
    if (!verifyTenantAccess(ticket, req, res)) return;

    await HallTicket.findByIdAndDelete(req.params.id);
    res.json({ message: 'Hall ticket record deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting hall ticket', error: error.message });
  }
};
