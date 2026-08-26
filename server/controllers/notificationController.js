import Notification from '../models/Notification.js';
import { extractCollegeId, getTenantFilter, verifyTenantAccess } from '../utils/tenantHelper.js';

export const getStudentNotifications = async (req, res) => {
  try {
    const { rollNo } = req.params;
    const collegeId = extractCollegeId(req);
    const tenantFilter = collegeId ? { collegeId } : {};

    const list = await Notification.find({
      ...tenantFilter,
      $or: [{ recipientRollNo: rollNo }, { recipientRollNo: 'ALL' }, { recipientRollNo: 'STAFF' }]
    }).sort({ createdAt: -1 });

    res.json(list);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching notifications', error: error.message });
  }
};

export const markNotificationRead = async (req, res) => {
  try {
    const notif = await Notification.findById(req.params.id);
    if (!notif) return res.status(404).json({ message: 'Notification not found' });
    if (!verifyTenantAccess(notif, req, res)) return;

    notif.isRead = true;
    await notif.save();

    res.json(notif);
  } catch (error) {
    res.status(500).json({ message: 'Error updating notification status', error: error.message });
  }
};
