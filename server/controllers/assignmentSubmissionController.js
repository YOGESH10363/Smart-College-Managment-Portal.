import AssignmentSubmission from '../models/AssignmentSubmission.js';
import Assignment from '../models/Assignment.js';
import Notification from '../models/Notification.js';
import { extractCollegeId, getTenantFilter, verifyTenantAccess } from '../utils/tenantHelper.js';

export const submitAssignment = async (req, res) => {
  try {
    const { assignmentId, rollNo, studentName, submissionText, collegeId: bodyCollegeId } = req.body;
    const targetCollegeId = bodyCollegeId || extractCollegeId(req);

    const assignment = await Assignment.findById(assignmentId);
    if (!assignment) {
      return res.status(404).json({ message: 'Assignment not found' });
    }
    if (!verifyTenantAccess(assignment, req, res)) return;

    let fileData = {};
    if (req.file) {
      fileData = {
        originalFileName: req.file.originalname,
        storedFileName: req.file.filename,
        filePath: req.file.path,
        fileUrl: `/api/files/submissions/${req.file.filename}`,
        fileType: req.file.mimetype,
        fileSize: req.file.size
      };
    }

    const submission = new AssignmentSubmission({
      assignmentId,
      collegeId: targetCollegeId || assignment.collegeId,
      assignmentTitle: assignment.title,
      rollNo,
      studentName: studentName || 'Student',
      teacherName: assignment.createdBy || 'Prof. Faculty',
      submissionText: submissionText || 'Attached File Submission',
      status: 'Submitted',
      ...fileData
    });

    const saved = await submission.save();

    await Notification.create({
      recipientRollNo: 'STAFF',
      collegeId: saved.collegeId,
      sender: studentName,
      senderRole: 'student',
      type: 'Assignment Submitted',
      title: `Assignment Submission: ${assignment.title}`,
      message: `${studentName} (${rollNo}) submitted assignment "${assignment.title}".`,
      relatedModule: 'assignments'
    });

    res.status(201).json(saved);
  } catch (error) {
    res.status(500).json({ message: 'Error submitting assignment', error: error.message });
  }
};

export const getTeacherSubmissions = async (req, res) => {
  try {
    const filter = getTenantFilter(req);
    const list = await AssignmentSubmission.find(filter).sort({ createdAt: -1 });
    res.json(list);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching submissions', error: error.message });
  }
};

export const evaluateSubmission = async (req, res) => {
  try {
    const { marks, feedback } = req.body;
    const submission = await AssignmentSubmission.findById(req.params.id);
    if (!submission) {
      return res.status(404).json({ message: 'Submission record not found' });
    }
    if (!verifyTenantAccess(submission, req, res)) return;

    submission.marks = Number(marks) || 0;
    submission.feedback = feedback || 'Good work!';
    submission.status = 'Evaluated';
    await submission.save();

    await Notification.create({
      recipientRollNo: submission.rollNo,
      collegeId: submission.collegeId,
      sender: submission.teacherName,
      senderRole: 'teacher',
      type: 'Assignment Evaluated',
      title: `Assignment Evaluated: ${submission.assignmentTitle}`,
      message: `Your submission for "${submission.assignmentTitle}" was evaluated. Marks: ${submission.marks}. Feedback: "${submission.feedback}"`,
      relatedModule: 'assignments'
    });

    res.json(submission);
  } catch (error) {
    res.status(500).json({ message: 'Error evaluating submission', error: error.message });
  }
};
