import Notice from '../models/Notice.js';
import Notification from '../models/Notification.js';
import { extractCollegeId, getTenantFilter, verifyTenantAccess } from '../utils/tenantHelper.js';

// Get notices with role-based audience filtering & expiry checks (Tenant Scoped)
export const getNotices = async (req, res) => {
  try {
    const { role, search, category, status, priority, audience } = req.query;
    let query = getTenantFilter(req);

    // 1. Role-Based Audience & Status Filtering for Non-Admin Portal Users
    if (role && role !== 'admin' && role !== 'all_admin') {
      const now = new Date();

      query.status = 'Published';

      query.$or = [
        { expiresAt: null },
        { expiresAt: { $gte: now } }
      ];

      let validTags = ['All Users', 'All Students'];

      if (role === 'student') {
        validTags = ['All Users', 'All Students', 'Students'];
      } else if (role === 'teacher') {
        validTags = ['All Users', 'Teachers', 'Teaching Staff'];
      } else if (role === 'librarian') {
        validTags = ['All Users', 'Librarians', 'Non-Teaching Staff'];
      } else if (role === 'office') {
        validTags = ['All Users', 'Office Staff', 'Non-Teaching Staff'];
      } else if (role === 'exam_department') {
        validTags = ['All Users', 'Exam Department'];
      }

      query.targetAudience = { $in: validTags };
    }

    // 2. Admin filters
    if (status && status !== 'all') {
      query.status = status;
    }
    if (category && category !== 'all') {
      query.category = category;
    }
    if (priority && priority !== 'all') {
      query.priority = priority;
    }
    if (audience && audience !== 'all') {
      query.targetAudience = { $in: [audience] };
    }

    if (search) {
      query.$and = query.$and || [];
      query.$and.push({
        $or: [
          { title: { $regex: search, $options: 'i' } },
          { content: { $regex: search, $options: 'i' } },
          { category: { $regex: search, $options: 'i' } }
        ]
      });
    }

    const list = await Notice.find(query).sort({ createdAt: -1 });
    res.json(list);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching notices', error: error.message });
  }
};

export const getNoticeById = async (req, res) => {
  try {
    const notice = await Notice.findById(req.params.id);
    if (!notice) return res.status(404).json({ message: 'Notice not found' });
    if (!verifyTenantAccess(notice, req, res)) return;

    res.json(notice);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching notice details', error: error.message });
  }
};

export const createNotice = async (req, res) => {
  try {
    const {
      title,
      content,
      category,
      priority,
      status,
      publishDate,
      expiresAt,
      targetAudience,
      postedBy,
      collegeId: bodyCollegeId
    } = req.body;

    const targetCollegeId = bodyCollegeId || extractCollegeId(req);

    if (!title || !content) {
      return res.status(400).json({ message: 'Title and Content are required' });
    }

    let audienceArray = ['All Users'];
    if (Array.isArray(targetAudience)) {
      audienceArray = targetAudience;
    } else if (typeof targetAudience === 'string' && targetAudience.trim()) {
      try {
        const parsed = JSON.parse(targetAudience);
        audienceArray = Array.isArray(parsed) ? parsed : [targetAudience];
      } catch (e) {
        audienceArray = targetAudience.includes(',') ? targetAudience.split(',').map(s => s.trim()) : [targetAudience];
      }
    }

    let fileData = {};
    if (req.file) {
      fileData = {
        originalFileName: req.file.originalname,
        storedFileName: req.file.filename,
        filePath: req.file.path,
        fileUrl: `/api/files/notices/${req.file.filename}`,
        fileType: req.file.mimetype,
        fileSize: req.file.size
      };
    }

    const notice = new Notice({
      title: title.trim(),
      collegeId: targetCollegeId,
      content: content.trim(),
      category: category || 'General',
      priority: priority || 'Normal',
      status: status || 'Published',
      publishDate: publishDate ? new Date(publishDate) : new Date(),
      expiresAt: expiresAt ? new Date(expiresAt) : null,
      targetAudience: audienceArray,
      postedBy: postedBy || 'Admin Office',
      createdBy: req.user?._id || null,
      ...fileData
    });

    const saved = await notice.save();

    // Trigger Notification for targeted users if Published (Tenant Scoped)
    if (notice.status === 'Published') {
      const recipientGroup = audienceArray.includes('All Users') ? 'ALL' : audienceArray.join(', ');
      await Notification.create({
        recipientRollNo: recipientGroup,
        collegeId: targetCollegeId,
        sender: postedBy || 'Admin Office',
        senderRole: 'admin',
        type: 'Notice Posted',
        title: `📢 Notice: ${title}`,
        message: content.substring(0, 120),
        relatedModule: 'notices'
      });
    }

    res.status(201).json(saved);
  } catch (error) {
    res.status(500).json({ message: 'Error creating notice', error: error.message });
  }
};

export const updateNotice = async (req, res) => {
  try {
    const {
      title,
      content,
      category,
      priority,
      status,
      publishDate,
      expiresAt,
      targetAudience,
      postedBy
    } = req.body;

    const notice = await Notice.findById(req.params.id);
    if (!notice) return res.status(404).json({ message: 'Notice not found' });
    if (!verifyTenantAccess(notice, req, res)) return;

    if (title) notice.title = title.trim();
    if (content) notice.content = content.trim();
    if (category) notice.category = category;
    if (priority) notice.priority = priority;
    if (status) notice.status = status;
    if (publishDate) notice.publishDate = new Date(publishDate);
    if (expiresAt !== undefined) notice.expiresAt = expiresAt ? new Date(expiresAt) : null;
    if (postedBy) notice.postedBy = postedBy;

    if (targetAudience) {
      if (Array.isArray(targetAudience)) {
        notice.targetAudience = targetAudience;
      } else if (typeof targetAudience === 'string') {
        try {
          const parsed = JSON.parse(targetAudience);
          notice.targetAudience = Array.isArray(parsed) ? parsed : [targetAudience];
        } catch (e) {
          notice.targetAudience = targetAudience.includes(',') ? targetAudience.split(',').map(s => s.trim()) : [targetAudience];
        }
      }
    }

    if (req.file) {
      notice.originalFileName = req.file.originalname;
      notice.storedFileName = req.file.filename;
      notice.filePath = req.file.path;
      notice.fileUrl = `/api/files/notices/${req.file.filename}`;
      notice.fileType = req.file.mimetype;
      notice.fileSize = req.file.size;
    }

    const updated = await notice.save();

    if (updated.status === 'Published') {
      const recipientGroup = updated.targetAudience.includes('All Users') ? 'ALL' : updated.targetAudience.join(', ');
      await Notification.create({
        recipientRollNo: recipientGroup,
        collegeId: updated.collegeId,
        sender: postedBy || 'Admin Office',
        senderRole: 'admin',
        type: 'Notice Updated',
        title: `📢 Notice Updated: ${updated.title}`,
        message: updated.content.substring(0, 120),
        relatedModule: 'notices'
      });
    }

    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: 'Error updating notice', error: error.message });
  }
};

export const toggleNoticeStatus = async (req, res) => {
  try {
    const notice = await Notice.findById(req.params.id);
    if (!notice) return res.status(404).json({ message: 'Notice not found' });
    if (!verifyTenantAccess(notice, req, res)) return;

    notice.status = notice.status === 'Published' ? 'Draft' : 'Published';
    await notice.save();

    res.json({ message: `Notice status updated to ${notice.status}`, notice });
  } catch (error) {
    res.status(500).json({ message: 'Error toggling notice status', error: error.message });
  }
};

export const deleteNotice = async (req, res) => {
  try {
    const notice = await Notice.findById(req.params.id);
    if (!notice) return res.status(404).json({ message: 'Notice not found' });
    if (!verifyTenantAccess(notice, req, res)) return;

    await Notice.findByIdAndDelete(req.params.id);
    res.json({ message: 'Notice deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting notice', error: error.message });
  }
};
