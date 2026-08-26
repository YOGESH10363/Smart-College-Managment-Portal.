import Note from '../models/Note.js';
import { extractCollegeId, getTenantFilter, verifyTenantAccess } from '../utils/tenantHelper.js';

export const getNotes = async (req, res) => {
  try {
    const { department, course, semester, subject } = req.query;
    let query = getTenantFilter(req);

    if (department) query.department = department;
    if (course) query.course = course;
    if (semester) query.semester = semester;
    if (subject) query.subject = subject;

    const list = await Note.find(query).sort({ createdAt: -1 });
    res.json(list);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching notes', error: error.message });
  }
};

export const createNote = async (req, res) => {
  try {
    const { title, subject, description, department, course, semester, division, uploadedBy, collegeId: bodyCollegeId } = req.body;
    const targetCollegeId = bodyCollegeId || extractCollegeId(req);

    if (!title || !subject || !description) {
      return res.status(400).json({ message: 'Title, Subject and Description are required' });
    }

    let fileData = {};
    if (req.file) {
      fileData = {
        originalFileName: req.file.originalname,
        storedFileName: req.file.filename,
        filePath: req.file.path,
        fileUrl: `/api/files/notes/${req.file.filename}`,
        fileType: req.file.mimetype,
        fileSize: req.file.size
      };
    }

    const note = new Note({
      title,
      collegeId: targetCollegeId,
      subject,
      description,
      department: department || 'Information Technology',
      course: course || 'BSc IT',
      semester: semester || 'Semester V',
      division: division || 'A',
      uploadedBy: uploadedBy || 'Prof. Faculty',
      ...fileData
    });

    const saved = await note.save();
    res.status(201).json(saved);
  } catch (error) {
    res.status(500).json({ message: 'Error uploading note', error: error.message });
  }
};

export const deleteNote = async (req, res) => {
  try {
    const note = await Note.findById(req.params.id);
    if (!note) return res.status(404).json({ message: 'Note not found' });
    if (!verifyTenantAccess(note, req, res)) return;

    await Note.findByIdAndDelete(req.params.id);
    res.json({ message: 'Note deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting note', error: error.message });
  }
};
