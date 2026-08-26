import Event from '../models/Event.js';
import Notification from '../models/Notification.js';
import { extractCollegeId, getTenantFilter, verifyTenantAccess } from '../utils/tenantHelper.js';

// Get Calendar Events with Role-based Target Audience Filtering (Tenant Scoped)
export const getEvents = async (req, res) => {
  try {
    const { role, category, month, year, search } = req.query;
    let query = getTenantFilter(req, { status: 'Published' });

    if (req.user?.role === 'admin') {
      delete query.status;
    }

    if (role && role !== 'admin') {
      query.targetAudience = { $in: ['All Users', role] };
    }

    if (category && category !== 'all') {
      query.category = category;
    }

    if (search && search.trim() !== '') {
      const regex = new RegExp(search.trim(), 'i');
      query.$or = [
        { title: regex },
        { description: regex },
        { venue: regex },
        { organizer: regex }
      ];
    }

    let list = await Event.find(query).sort({ date: 1 });

    if (month || year) {
      list = list.filter(evt => {
        if (!evt.date) return false;
        const [y, m] = evt.date.split('-');
        if (year && y !== year.toString()) return false;
        if (month && m !== month.toString().padStart(2, '0')) return false;
        return true;
      });
    }

    res.json(list);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching calendar events', error: error.message });
  }
};

// Create Calendar Event & Trigger Notifications (Tenant Scoped)
export const createEvent = async (req, res) => {
  try {
    const { title, date, startTime, endTime, time, venue, description, organizer, category, priority, targetAudience, status, collegeId: bodyCollegeId } = req.body;
    const targetCollegeId = bodyCollegeId || extractCollegeId(req);

    if (!title || !date || !description) {
      return res.status(400).json({ message: 'Title, Date, and Description are required' });
    }

    const event = new Event({
      title: title.trim(),
      collegeId: targetCollegeId,
      date,
      startTime: startTime || time || '10:00 AM',
      endTime: endTime || '05:00 PM',
      time: startTime || time || '10:00 AM',
      venue: venue || 'Main Campus',
      description,
      organizer: organizer || 'College Administration',
      category: category || 'Academic',
      priority: priority || 'Normal',
      targetAudience: Array.isArray(targetAudience) && targetAudience.length > 0 ? targetAudience : ['All Users'],
      status: status || 'Published',
      createdBy: req.user?.name || 'Admin'
    });

    const saved = await event.save();

    if (saved.status === 'Published') {
      await Notification.create({
        recipientRollNo: 'STAFF',
        collegeId: targetCollegeId,
        sender: req.user?.name || 'College Admin',
        senderRole: req.user?.role || 'admin',
        type: 'Calendar Event',
        title: `📅 ${saved.category}: ${saved.title}`,
        message: `${saved.title} scheduled on ${saved.date} at ${saved.venue}. Target: ${saved.targetAudience.join(', ')}`,
        relatedModule: 'calendar'
      });
    }

    res.status(201).json(saved);
  } catch (error) {
    res.status(500).json({ message: 'Error creating event', error: error.message });
  }
};

export const updateEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ message: 'Calendar event not found' });
    if (!verifyTenantAccess(event, req, res)) return;

    const updated = await Event.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: 'Error updating event', error: error.message });
  }
};

export const deleteEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ message: 'Calendar event not found' });
    if (!verifyTenantAccess(event, req, res)) return;

    await Event.findByIdAndDelete(req.params.id);
    res.json({ message: 'Calendar event deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting event', error: error.message });
  }
};
