import Assignment from '../models/Assignment.js';
import { extractCollegeId, getTenantFilter, verifyTenantAccess } from '../utils/tenantHelper.js';

export const getAssignments = async (req, res) => {
  try {
    const filter = getTenantFilter(req);
    const list = await Assignment.find(filter).sort({ createdAt: -1 });
    res.json(list);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching assignments', error: error.message });
  }
};

export const createAssignment = async (req, res) => {
  try {
    const { title, description, dueDate, subject, department, course, semester, createdBy, collegeId: bodyCollegeId } = req.body;
    const targetCollegeId = bodyCollegeId || extractCollegeId(req);

    if (!title || !description || !dueDate || !subject) {
      return res.status(400).json({ message: 'Title, Description, Subject and Due Date are required' });
    }

    let fileData = {};
    if (req.file) {
      fileData = {
        originalFileName: req.file.originalname,
        storedFileName: req.file.filename,
        filePath: req.file.path,
        fileUrl: `/api/files/assignments/${req.file.filename}`,
        fileType: req.file.mimetype,
        fileSize: req.file.size
      };
    }

    const assignment = new Assignment({
      title,
      collegeId: targetCollegeId,
      description,
      dueDate,
      subject,
      department: department || 'Information Technology',
      course: course || 'BSc IT',
      semester: semester || 'Semester V',
      createdBy: createdBy || 'Prof. Faculty',
      ...fileData
    });

    const saved = await assignment.save();
    res.status(201).json(saved);
  } catch (error) {
    res.status(500).json({ message: 'Error creating assignment', error: error.message });
  }
};

export const deleteAssignment = async (req, res) => {
  try {
    const assignment = await Assignment.findById(req.params.id);
    if (!assignment) return res.status(404).json({ message: 'Assignment not found' });
    if (!verifyTenantAccess(assignment, req, res)) return;

    await Assignment.findByIdAndDelete(req.params.id);
    res.json({ message: 'Assignment deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting assignment', error: error.message });
  }
};
