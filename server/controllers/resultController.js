import Result from '../models/Result.js';
import Notification from '../models/Notification.js';
import { extractCollegeId, getTenantFilter, verifyTenantAccess } from '../utils/tenantHelper.js';

const calculateGrade = (percentage) => {
  if (percentage >= 85) return 'O';
  if (percentage >= 75) return 'A+';
  if (percentage >= 65) return 'A';
  if (percentage >= 55) return 'B+';
  if (percentage >= 50) return 'B';
  if (percentage >= 40) return 'C';
  return 'F';
};

export const getResults = async (req, res) => {
  try {
    const filter = getTenantFilter(req);
    const list = await Result.find(filter).sort({ createdAt: -1 });
    res.json(list);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching results', error: error.message });
  }
};

export const createResult = async (req, res) => {
  try {
    const { rollNo, studentName, subject, examType, marks, totalMarks, enteredBy, collegeId: bodyCollegeId } = req.body;
    const targetCollegeId = bodyCollegeId || extractCollegeId(req);

    if (!rollNo || !subject || !examType || marks === undefined) {
      return res.status(400).json({ message: 'Roll Number, Subject, Exam Type and Marks are required' });
    }

    const marksNum = Number(marks);
    const totalNum = Number(totalMarks) || 100;
    const percentage = Number(((marksNum / totalNum) * 100).toFixed(1));
    const grade = calculateGrade(percentage);

    let fileData = {};
    if (req.file) {
      fileData = {
        originalFileName: req.file.originalname,
        storedFileName: req.file.filename,
        filePath: req.file.path,
        fileUrl: `/api/files/results/${req.file.filename}`,
        fileType: req.file.mimetype,
        fileSize: req.file.size
      };
    }

    const newResult = new Result({
      rollNo,
      collegeId: targetCollegeId,
      studentName: studentName || 'Student',
      subject,
      examType,
      marks: marksNum,
      totalMarks: totalNum,
      percentage,
      grade,
      status: 'Submitted',
      enteredBy: enteredBy || 'Prof. Faculty',
      ...fileData
    });

    const saved = await newResult.save();
    res.status(201).json(saved);
  } catch (error) {
    res.status(500).json({ message: 'Error uploading result', error: error.message });
  }
};

export const getStudentResults = async (req, res) => {
  try {
    const { rollNo } = req.params;
    const filter = getTenantFilter(req, { rollNo: rollNo.trim(), status: 'Published' });
    const list = await Result.find(filter).sort({ createdAt: -1 });
    res.json(list);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching student results', error: error.message });
  }
};

export const updateResultStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const result = await Result.findById(req.params.id);
    if (!result) {
      return res.status(404).json({ message: 'Result record not found' });
    }
    if (!verifyTenantAccess(result, req, res)) return;

    result.status = status;
    await result.save();

    if (status === 'Published') {
      await Notification.create({
        recipientRollNo: result.rollNo,
        collegeId: result.collegeId,
        sender: 'Exam Department',
        senderRole: 'exam_department',
        type: 'Result Published',
        title: `Official Result Published: ${result.subject}`,
        message: `Your result for ${result.subject} (${result.examType}) has been published. Grade: ${result.grade} (${result.percentage}%).`,
        relatedModule: 'results'
      });
    }

    res.json(result);
  } catch (error) {
    res.status(500).json({ message: 'Error updating result status', error: error.message });
  }
};
