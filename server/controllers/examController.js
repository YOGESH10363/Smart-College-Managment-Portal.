import Exam from '../models/Exam.js';
import { extractCollegeId, getTenantFilter } from '../utils/tenantHelper.js';

export const getExams = async (req, res) => {
  try {
    const filter = getTenantFilter(req);
    const exams = await Exam.find(filter).sort({ date: 1 });
    res.json(exams);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching exams', error: error.message });
  }
};

export const createExam = async (req, res) => {
  try {
    const { title, examType, subject, course, semester, date, time, room, collegeId: bodyCollegeId } = req.body;
    const targetCollegeId = bodyCollegeId || extractCollegeId(req);

    if (!title || !examType || !subject || !date || !time) {
      return res.status(400).json({ message: 'Title, Exam Type, Subject, Date, and Time are required' });
    }
    const exam = new Exam({
      title,
      collegeId: targetCollegeId,
      examType,
      subject,
      course,
      semester,
      date,
      time,
      room
    });
    const saved = await exam.save();
    res.status(201).json(saved);
  } catch (error) {
    res.status(500).json({ message: 'Error scheduling exam', error: error.message });
  }
};
