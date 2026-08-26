import ProfileChangeRequest from '../models/ProfileChangeRequest.js';
import Student from '../models/Student.js';
import Notification from '../models/Notification.js';
import { extractCollegeId, getTenantFilter, verifyTenantAccess } from '../utils/tenantHelper.js';

export const requestFieldChange = async (req, res) => {
  try {
    const { rollNo, studentName, fieldName, oldValue, newValue, reason, collegeId: bodyCollegeId } = req.body;
    const targetCollegeId = bodyCollegeId || extractCollegeId(req);

    if (!rollNo || !fieldName || !newValue || !reason) {
      return res.status(400).json({ message: 'Field Name, New Value, and Reason are required' });
    }

    const request = new ProfileChangeRequest({
      rollNo,
      collegeId: targetCollegeId,
      studentName: studentName || 'Student',
      fieldName,
      oldValue: oldValue || 'N/A',
      newValue,
      reason,
      status: 'Pending'
    });

    const saved = await request.save();
    res.status(201).json(saved);
  } catch (error) {
    res.status(500).json({ message: 'Error submitting profile change request', error: error.message });
  }
};

export const getProfileRequests = async (req, res) => {
  try {
    const filter = getTenantFilter(req);
    const list = await ProfileChangeRequest.find(filter).sort({ createdAt: -1 });
    res.json(list);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching profile requests', error: error.message });
  }
};

export const approveProfileRequest = async (req, res) => {
  try {
    const { status } = req.body;
    const request = await ProfileChangeRequest.findById(req.params.id);
    if (!request) {
      return res.status(404).json({ message: 'Request not found' });
    }
    if (!verifyTenantAccess(request, req, res)) return;

    request.status = status;
    await request.save();

    if (status === 'Approved') {
      const tenantFilter = request.collegeId ? { collegeId: request.collegeId } : {};
      const student = await Student.findOne({ rollNo: request.rollNo, ...tenantFilter });
      if (student && student[request.fieldName] !== undefined) {
        student[request.fieldName] = request.newValue;
        await student.save();
      }
    }

    await Notification.create({
      recipientRollNo: request.rollNo,
      collegeId: request.collegeId,
      sender: 'Admin Office',
      senderRole: 'admin',
      type: 'Profile Change Request Update',
      title: `Profile Change Request ${status}`,
      message: `Your request to change "${request.fieldName}" to "${request.newValue}" has been ${status.toLowerCase()}.`,
      relatedModule: 'profile'
    });

    res.json(request);
  } catch (error) {
    res.status(500).json({ message: 'Error processing profile request', error: error.message });
  }
};
