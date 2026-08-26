import Feedback from '../models/Feedback.js';
import { extractCollegeId, getTenantFilter, verifyTenantAccess } from '../utils/tenantHelper.js';

export const getFeedbacks = async (req, res) => {
  try {
    const filter = getTenantFilter(req);
    const list = await Feedback.find(filter).sort({ createdAt: -1 });
    res.json(list);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching feedback', error: error.message });
  }
};

export const createFeedback = async (req, res) => {
  try {
    const { studentId, studentName, message, collegeId: bodyCollegeId } = req.body;
    const targetCollegeId = bodyCollegeId || extractCollegeId(req);

    if (!message) {
      return res.status(400).json({ message: 'Feedback message is required' });
    }
    const feedback = new Feedback({
      studentId: studentId || 'Anonymous',
      collegeId: targetCollegeId,
      studentName: studentName || 'Student',
      message
    });
    const saved = await feedback.save();
    res.status(201).json(saved);
  } catch (error) {
    res.status(500).json({ message: 'Error submitting feedback', error: error.message });
  }
};

export const deleteFeedback = async (req, res) => {
  try {
    const feedback = await Feedback.findById(req.params.id);
    if (!feedback) return res.status(404).json({ message: 'Feedback not found' });
    if (!verifyTenantAccess(feedback, req, res)) return;

    await Feedback.findByIdAndDelete(req.params.id);
    res.json({ message: 'Feedback deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting feedback', error: error.message });
  }
};
