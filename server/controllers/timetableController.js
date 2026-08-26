import Timetable from '../models/Timetable.js';
import { extractCollegeId, getTenantFilter } from '../utils/tenantHelper.js';

export const getTimetable = async (req, res) => {
  try {
    const filter = getTenantFilter(req);
    const list = await Timetable.find(filter);
    res.json(list);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching timetable', error: error.message });
  }
};

export const createTimetable = async (req, res) => {
  try {
    const { day, subject, time, division, faculty, collegeId: bodyCollegeId } = req.body;
    const targetCollegeId = bodyCollegeId || extractCollegeId(req);

    if (!day || !subject || !time) {
      return res.status(400).json({ message: 'Day, Subject, and Time are required' });
    }
    const item = new Timetable({
      day,
      collegeId: targetCollegeId,
      subject,
      time,
      division,
      faculty
    });
    const saved = await item.save();
    res.status(201).json(saved);
  } catch (error) {
    res.status(500).json({ message: 'Error creating timetable entry', error: error.message });
  }
};
