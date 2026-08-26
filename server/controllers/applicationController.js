import Application from '../models/Application.js';
import Notification from '../models/Notification.js';
import Student from '../models/Student.js';
import { extractCollegeId, getTenantFilter, verifyTenantAccess } from '../utils/tenantHelper.js';

// Get Applications with Search, Status, and Priority Filtering (Office Inbox - Tenant Scoped)
export const getApplications = async (req, res) => {
  try {
    const { status, search, priority, department, applicationType } = req.query;
    let query = getTenantFilter(req);

    if (status && status !== 'All' && status !== 'all') {
      if (status === 'Pending') {
        query.status = { $in: ['Pending', 'Submitted'] };
      } else {
        query.status = status;
      }
    }

    if (priority && priority !== 'All') {
      query.priority = priority;
    }

    if (department && department !== 'All') {
      query.department = department;
    }

    if (applicationType) {
      query.applicationType = applicationType;
    }

    if (search && search.trim() !== '') {
      const searchRegex = new RegExp(search.trim(), 'i');
      query.$or = [
        { studentName: searchRegex },
        { rollNo: searchRegex },
        { applicationId: searchRegex },
        { applicationType: searchRegex },
        { subject: searchRegex }
      ];
    }

    const list = await Application.find(query).sort({ createdAt: -1 });

    if (req.query.withStats === 'true') {
      const tenantFilter = getTenantFilter(req);
      const total = await Application.countDocuments(tenantFilter);
      const pending = await Application.countDocuments({ ...tenantFilter, status: { $in: ['Pending', 'Submitted'] } });
      const inProgress = await Application.countDocuments({ ...tenantFilter, status: 'In Progress' });
      const correctionRequired = await Application.countDocuments({ ...tenantFilter, status: 'Correction Required' });
      const approved = await Application.countDocuments({ ...tenantFilter, status: 'Approved' });
      const rejected = await Application.countDocuments({ ...tenantFilter, status: 'Rejected' });
      const completed = await Application.countDocuments({ ...tenantFilter, status: 'Completed' });

      return res.json({
        applications: list,
        stats: { total, pending, inProgress, correctionRequired, approved, rejected, completed }
      });
    }

    res.json(list);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching applications', error: error.message });
  }
};

// Module 1: MAHADBT Scholarship Summary & Roster (Tenant Scoped)
export const getMahadbtSummaryAndList = async (req, res) => {
  try {
    const { search, department, course, semester, status, scholarshipType } = req.query;
    const tenantFilter = getTenantFilter(req);
    
    let query = {
      ...tenantFilter,
      $or: [
        { applicationType: { $regex: /MAHADBT|Scholarship|Freeship/i } },
        { 'mahadbtDetails.scholarshipType': { $exists: true, $ne: '' } }
      ]
    };

    if (status && status !== 'all') {
      query.status = status;
    }
    if (department && department !== 'All') {
      query.department = department;
    }
    if (course && course !== 'All') {
      query.course = course;
    }
    if (scholarshipType && scholarshipType !== 'all') {
      query['mahadbtDetails.scholarshipType'] = scholarshipType;
    }

    if (search && search.trim() !== '') {
      const regex = new RegExp(search.trim(), 'i');
      query.$and = query.$and || [];
      query.$and.push({
        $or: [
          { studentName: regex },
          { rollNo: regex },
          { applicationId: regex },
          { 'mahadbtDetails.appRefNo': regex }
        ]
      });
    }

    const list = await Application.find(query).sort({ createdAt: -1 });

    // Dynamic Summary Counts from MongoDB (Tenant Scoped)
    const totalEligible = await Student.countDocuments(tenantFilter);
    const allMahadbt = await Application.find({
      ...tenantFilter,
      $or: [
        { applicationType: { $regex: /MAHADBT|Scholarship|Freeship/i } },
        { 'mahadbtDetails.scholarshipType': { $exists: true, $ne: '' } }
      ]
    });

    const totalSubmitted = allMahadbt.length;
    const pendingCount = allMahadbt.filter(a => a.status === 'Pending' || a.status === 'Submitted').length;
    const underVerification = allMahadbt.filter(a => a.status === 'Under Verification').length;
    const docsRequired = allMahadbt.filter(a => a.status === 'Correction Required' || a.status === 'Documents Required').length;
    const verified = allMahadbt.filter(a => a.status === 'Verified' || a.status === 'Forwarded').length;
    const approved = allMahadbt.filter(a => a.status === 'Approved' || a.status === 'Completed').length;
    const rejected = allMahadbt.filter(a => a.status === 'Rejected').length;

    res.json({
      summary: {
        totalEligible,
        totalSubmitted,
        pendingCount,
        underVerification,
        docsRequired,
        verified,
        approved,
        rejected
      },
      applications: list
    });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching MAHADBT scholarship data', error: error.message });
  }
};

// Module 2: Transport Concession Roster & Approval (Tenant Scoped)
export const getConcessionApplications = async (req, res) => {
  try {
    const { transportType, status, search } = req.query;
    const tenantFilter = getTenantFilter(req);

    let query = {
      ...tenantFilter,
      $or: [
        { applicationType: { $regex: /Concession|Bus|Railway/i } },
        { 'concessionDetails.transportType': { $in: ['Bus', 'Railway'] } }
      ]
    };

    if (status && status !== 'all') {
      query.status = status;
    }

    if (transportType && transportType !== 'all') {
      query['concessionDetails.transportType'] = transportType;
    }

    if (search && search.trim() !== '') {
      const regex = new RegExp(search.trim(), 'i');
      query.$and = query.$and || [];
      query.$and.push({
        $or: [
          { studentName: regex },
          { rollNo: regex },
          { applicationId: regex },
          { 'concessionDetails.fromStation': regex },
          { 'concessionDetails.toStation': regex }
        ]
      });
    }

    const list = await Application.find(query).sort({ createdAt: -1 });
    res.json(list);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching concession applications', error: error.message });
  }
};

// Approve Transport Concession & Generate Official Concession Letter
export const approveConcessionApplication = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, officeComment, validUntilMonths } = req.body;

    const app = await Application.findById(id);
    if (!app) {
      return res.status(404).json({ message: 'Concession application record not found' });
    }
    if (!verifyTenantAccess(app, req, res)) return;

    const staffName = req.user?.name || 'Office Staff';
    const letterNo = `CONC-2026-${Date.now().toString().slice(-6)}`;
    const issueDate = new Date();
    const validUntil = new Date();
    validUntil.setMonth(validUntil.getMonth() + (Number(validUntilMonths) || 3));

    app.status = status || 'Approved';
    app.processedByName = staffName;
    app.officeComment = officeComment || `Concession letter issued. Valid until ${validUntil.toLocaleDateString('en-IN')}`;

    // Update Concession Letter metadata
    app.concessionDetails.concessionLetterNo = letterNo;
    app.concessionDetails.issueDate = issueDate;
    app.concessionDetails.validUntil = validUntil;

    // Timeline History
    app.history.push({
      action: `Concession Application ${app.status}`,
      performedBy: staffName,
      role: 'office',
      comment: `Issued official concession letter (${letterNo}). Valid until ${validUntil.toLocaleDateString('en-IN')}`
    });

    const updated = await app.save();

    // Trigger Notification for Student (Tenant Scoped)
    await Notification.create({
      recipientRollNo: app.rollNo,
      collegeId: app.collegeId,
      sender: staffName,
      senderRole: 'office',
      type: 'Concession Letter',
      title: `🎫 ${app.concessionDetails.transportType || 'Transport'} Concession Approved!`,
      message: `Your ${app.concessionDetails.transportType} Concession request (${letterNo}) has been approved. Printable concession letter is now available!`,
      relatedModule: 'applications'
    });

    res.json({
      message: `Concession letter ${letterNo} approved for ${app.studentName}!`,
      application: updated
    });
  } catch (error) {
    res.status(500).json({ message: 'Error approving concession application', error: error.message });
  }
};

// Get Student-Specific Applications (Tenant Scoped)
export const getStudentApplications = async (req, res) => {
  try {
    const { rollNo } = req.params;
    const filter = getTenantFilter(req, { rollNo: rollNo.trim() });
    const list = await Application.find(filter).sort({ createdAt: -1 });
    res.json(list);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching student applications', error: error.message });
  }
};

// Create Student Application (Tenant Scoped)
export const createApplication = async (req, res) => {
  try {
    const {
      rollNo,
      studentName,
      course,
      department,
      semester,
      academicYear,
      applicationType,
      recipientRole,
      subject,
      description,
      requiredDate,
      priority,
      scholarshipType,
      category,
      appRefNo,
      annualIncome,
      transportType,
      fromStation,
      toStation,
      passClass,
      routeDepot,
      fromDate,
      toDate,
      collegeId: bodyCollegeId
    } = req.body;

    const targetCollegeId = bodyCollegeId || extractCollegeId(req);

    if (!rollNo || !applicationType || !subject || !description) {
      return res.status(400).json({ message: 'Roll No, Application Type, Subject, and Description are required' });
    }

    const appId = `APP-${Date.now().toString().slice(-6)}`;

    let studentAttachment = {};
    if (req.file) {
      studentAttachment = {
        originalName: req.file.originalname,
        storedName: req.file.filename,
        fileUrl: `/api/files/office-documents/${req.file.filename}`,
        mimeType: req.file.mimetype,
        fileSize: req.file.size
      };
    }

    const newApp = new Application({
      applicationId: appId,
      collegeId: targetCollegeId,
      rollNo: rollNo.trim(),
      studentName: studentName || 'Student',
      course: course || 'BSc IT',
      department: department || 'Information Technology',
      semester: semester || 'Semester V',
      academicYear: academicYear || '2026-2027',
      applicationType,
      recipientRole: recipientRole || 'office',
      subject,
      description,
      requiredDate: requiredDate || new Date().toISOString().split('T')[0],
      priority: priority || 'Normal',
      status: 'Pending',
      studentAttachment,
      mahadbtDetails: {
        scholarshipType: scholarshipType || 'Post-Matric Scholarship',
        category: category || 'OPEN',
        appRefNo: appRefNo || `MDBT-${Date.now().toString().slice(-6)}`,
        annualIncome: Number(annualIncome) || 0
      },
      concessionDetails: {
        transportType: transportType || (applicationType.includes('Bus') ? 'Bus' : applicationType.includes('Railway') ? 'Railway' : 'None'),
        fromStation: fromStation || '',
        toStation: toStation || '',
        passClass: passClass || 'Second Class',
        routeDepot: routeDepot || '',
        fromDate: fromDate || '',
        toDate: toDate || ''
      },
      history: [
        {
          action: 'Submitted Application',
          performedBy: studentName || 'Student',
          role: 'student',
          comment: `Submitted ${applicationType} request: "${subject}"`
        }
      ]
    });

    const saved = await newApp.save();

    // Create Notification for Office Staff (Tenant Scoped)
    await Notification.create({
      recipientRollNo: 'STAFF',
      collegeId: targetCollegeId,
      sender: studentName || 'Student',
      senderRole: 'student',
      type: 'New Application',
      title: `New ${applicationType} Application (${appId})`,
      message: `Student ${studentName} (${rollNo}) submitted ${applicationType}: "${subject}". Priority: ${priority || 'Normal'}.`,
      relatedModule: 'applications'
    });

    res.status(201).json(saved);
  } catch (error) {
    res.status(500).json({ message: 'Error submitting application', error: error.message });
  }
};

// Office Staff Request Required Documents from Student
export const requestRequiredDocuments = async (req, res) => {
  try {
    const { requiredDocumentsList, officeComment, processedByName } = req.body;
    const app = await Application.findById(req.params.id);
    if (!app) {
      return res.status(404).json({ message: 'Application record not found' });
    }
    if (!verifyTenantAccess(app, req, res)) return;

    if (!requiredDocumentsList || !requiredDocumentsList.trim()) {
      return res.status(400).json({ message: 'Please specify the list of required documents to request from student.' });
    }

    const staffName = processedByName || req.user?.name || 'Office Staff';
    const cleanDocs = requiredDocumentsList.trim();
    const cleanComment = officeComment ? officeComment.trim() : `Office requires: ${cleanDocs}`;

    app.status = 'Correction Required';
    app.requiredDocumentsList = cleanDocs;
    app.correctionReason = cleanDocs;
    app.officeComment = cleanComment;
    app.documentRequestRemarks = cleanComment;
    app.documentRequestedAt = new Date();
    app.processedByName = staffName;

    app.history.push({
      action: 'Office Requested Required Documents',
      performedBy: staffName,
      role: 'office',
      comment: `Requested Documents: ${cleanDocs}. Remarks: ${cleanComment}`,
      timestamp: new Date()
    });

    const updated = await app.save();

    await Notification.create({
      recipientRollNo: app.rollNo,
      collegeId: app.collegeId,
      sender: staffName,
      senderRole: 'office',
      type: 'Document Required',
      title: `📄 Action Required: Upload Documents (${app.applicationId})`,
      message: `Office Staff has requested supporting document(s) for your ${app.applicationType}: "${cleanDocs}". Remarks: ${cleanComment}`,
      relatedModule: 'applications'
    });

    res.json({
      message: `Document requirement request sent to student (${app.studentName})!`,
      application: updated
    });
  } catch (error) {
    res.status(500).json({ message: 'Error requesting documents', error: error.message });
  }
};

// Update Application Status & Log History
export const updateApplicationStatus = async (req, res) => {
  try {
    const { status, comment, processedByName, correctionReason } = req.body;
    const app = await Application.findById(req.params.id);
    if (!app) {
      return res.status(404).json({ message: 'Application record not found' });
    }
    if (!verifyTenantAccess(app, req, res)) return;

    const staffName = processedByName || req.user?.name || 'Office Staff';
    const actionComment = comment || correctionReason || `Status updated to ${status}`;

    app.status = status;
    if (processedByName) app.processedByName = staffName;
    if (comment) app.officeComment = comment;
    if (correctionReason) app.correctionReason = correctionReason;

    app.history.push({
      action: `Status: ${status}`,
      performedBy: staffName,
      role: 'office',
      comment: actionComment,
      timestamp: new Date()
    });

    const updated = await app.save();

    await Notification.create({
      recipientRollNo: app.rollNo,
      collegeId: app.collegeId,
      sender: staffName,
      senderRole: 'office',
      type: 'Application Update',
      title: `Application ${app.applicationId} Update: ${status}`,
      message: `Your ${app.applicationType} application is now "${status}". Comment: ${actionComment}`,
      relatedModule: 'applications'
    });

    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: 'Error updating application status', error: error.message });
  }
};

// Office Staff Upload Official Issued Certificate PDF & Complete Application
export const uploadOfficialDocument = async (req, res) => {
  try {
    const app = await Application.findById(req.params.id);
    if (!app) {
      return res.status(404).json({ message: 'Application record not found' });
    }
    if (!verifyTenantAccess(app, req, res)) return;

    if (!req.file) {
      return res.status(400).json({ message: 'Please attach the official certificate PDF file.' });
    }

    const { documentType, comment, processedByName } = req.body;
    const staffName = processedByName || req.user?.name || 'Office Staff';

    app.officialDocument = {
      documentType: documentType || app.applicationType,
      originalName: req.file.originalname,
      storedName: req.file.filename,
      fileUrl: `/api/files/office-documents/${req.file.filename}`,
      mimeType: req.file.mimetype,
      fileSize: req.file.size,
      issuedBy: staffName,
      issuedAt: new Date()
    };

    app.status = 'Completed';
    app.processedByName = staffName;
    if (comment) app.officeComment = comment;

    app.history.push({
      action: 'Official Certificate PDF Uploaded & Completed',
      performedBy: staffName,
      role: 'office',
      comment: comment || `Issued official ${documentType || app.applicationType} document PDF.`
    });

    const updated = await app.save();

    await Notification.create({
      recipientRollNo: app.rollNo,
      collegeId: app.collegeId,
      sender: staffName,
      senderRole: 'office',
      type: 'Document Ready',
      title: `Official Document Issued: ${app.applicationType}`,
      message: `Your ${app.applicationType} (${app.applicationId}) has been completed. Official PDF certificate is ready for download!`,
      relatedModule: 'applications'
    });

    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: 'Error issuing official document', error: error.message });
  }
};

// Student Resubmit Application After Correction / Document Request
export const resubmitApplication = async (req, res) => {
  try {
    const app = await Application.findById(req.params.id);
    if (!app) {
      return res.status(404).json({ message: 'Application record not found' });
    }
    if (!verifyTenantAccess(app, req, res)) return;

    const { description } = req.body;

    if (req.file) {
      app.studentAttachment = {
        originalName: req.file.originalname,
        storedName: req.file.filename,
        fileUrl: `/api/files/office-documents/${req.file.filename}`,
        mimeType: req.file.mimetype,
        fileSize: req.file.size
      };
    }

    if (description) {
      app.description = description;
    }

    app.status = 'Pending';

    app.history.push({
      action: 'Student Resubmitted Requested Document',
      performedBy: app.studentName,
      role: 'student',
      comment: description || 'Uploaded requested document attachment.'
    });

    const updated = await app.save();

    await Notification.create({
      recipientRollNo: 'STAFF',
      collegeId: app.collegeId,
      sender: app.studentName,
      senderRole: 'student',
      type: 'Application Resubmitted',
      title: `Requested Document Uploaded (${app.applicationId})`,
      message: `${app.studentName} (${app.rollNo}) uploaded requested document for ${app.applicationType}.`,
      relatedModule: 'applications'
    });

    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: 'Error resubmitting application', error: error.message });
  }
};
