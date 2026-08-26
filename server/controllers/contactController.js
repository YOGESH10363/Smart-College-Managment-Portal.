import User from '../models/User.js';
import Student from '../models/Student.js';
import Teacher from '../models/Teacher.js';
import Staff from '../models/Staff.js';
import Department from '../models/Department.js';
import { extractCollegeId, getTenantFilter } from '../utils/tenantHelper.js';

// Get Authorized Contacts Directory based on logged-in user role (Tenant Scoped)
export const getContacts = async (req, res) => {
  try {
    const userRole = req.headers['x-user-role'] || req.query.userRole || 'student';
    const { role, department, search } = req.query;

    let roleQuery = getTenantFilter(req);

    // Role-based Contact Visibility Rules
    if (userRole === 'student') {
      if (role && role !== 'all' && ['teacher', 'office', 'librarian', 'exam_department', 'admin'].includes(role)) {
        roleQuery.role = role;
      } else {
        roleQuery.role = { $in: ['teacher', 'office', 'librarian', 'exam_department', 'admin'] };
      }
    } else if (role && role !== 'all') {
      roleQuery.role = role;
    }

    if (search && search.trim() !== '') {
      const searchRegex = new RegExp(search.trim(), 'i');
      roleQuery.$or = [
        { name: searchRegex },
        { username: searchRegex },
        { email: searchRegex },
        { phone: searchRegex }
      ];
    }

    // Fetch matching Users and sanitize (exclude passwordHash)
    const users = await User.find(roleQuery).select('-passwordHash').sort({ name: 1 });

    // Enrich contacts with profile details
    const contacts = await Promise.all(
      users.map(async (u) => {
        let profile = {};
        const tenantFilter = u.collegeId ? { collegeId: u.collegeId } : {};

        if (u.role === 'student') {
          const st = await Student.findOne({ ...tenantFilter, $or: [{ user: u._id }, { rollNo: u.username }, { email: u.email }] });
          if (st) {
            profile = {
              rollNo: st.rollNo,
              studentId: st.studentId,
              course: st.course,
              department: st.department,
              mobileNumber: st.phone || u.phone,
              whatsappNumber: st.phone || u.phone
            };
          }
        } else if (u.role === 'teacher') {
          const tc = await Teacher.findOne({ ...tenantFilter, $or: [{ user: u._id }, { employeeId: u.username }, { email: u.email }] });
          if (tc) {
            profile = {
              employeeId: tc.employeeId,
              department: tc.department,
              designation: tc.designation,
              subject: tc.subject,
              mobileNumber: tc.phone || u.phone,
              whatsappNumber: tc.phone || u.phone
            };
          }
        } else if (['librarian', 'office', 'exam_department'].includes(u.role)) {
          const sf = await Staff.findOne({ ...tenantFilter, $or: [{ email: u.email }, { name: u.name }] });
          if (sf) {
            profile = {
              employeeId: sf.staffId,
              department: sf.department,
              designation: sf.designation,
              mobileNumber: sf.phone || u.phone,
              whatsappNumber: sf.phone || u.phone
            };
          }
        }

        return {
          id: u._id,
          name: u.name,
          username: u.username,
          role: u.role,
          email: u.email || '',
          mobileNumber: u.phone || profile.mobileNumber || '',
          whatsappNumber: u.phone || profile.whatsappNumber || '',
          department: profile.department || (u.role === 'teacher' ? 'Information Technology' : 'General Office'),
          designation: profile.designation || u.role.toUpperCase(),
          subject: profile.subject || '',
          course: profile.course || '',
          rollNo: profile.rollNo || '',
          employeeId: profile.employeeId || ''
        };
      })
    );

    res.json(contacts);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching contacts directory', error: error.message });
  }
};

// Get All Active HOD Contacts across Departments (Tenant Scoped)
export const getHODContacts = async (req, res) => {
  try {
    const { department, search } = req.query;
    let query = getTenantFilter(req, { designation: { $regex: /HOD|Head/i } });

    if (department && department !== 'All') {
      query.department = department;
    }

    if (search && search.trim() !== '') {
      const searchRegex = new RegExp(search.trim(), 'i');
      query.$or = [
        { name: searchRegex },
        { department: searchRegex },
        { employeeId: searchRegex }
      ];
    }

    const hodTeachers = await Teacher.find(query).sort({ department: 1 });

    let hodList = await Promise.all(
      hodTeachers.map(async (t) => {
        const u = await User.findOne({ email: t.email, ...(t.collegeId ? { collegeId: t.collegeId } : {}) }) || {};
        return {
          id: t._id,
          name: t.name,
          role: 'teacher',
          designation: 'Head of Department (HOD)',
          department: t.department || 'Information Technology',
          employeeId: t.employeeId || 'HOD-IT-001',
          email: t.email || u.email || 'hod@college.edu',
          mobileNumber: t.phone || u.phone || '9876543210',
          whatsappNumber: t.phone || u.phone || '9876543210',
          subject: t.subject || 'Department Administration'
        };
      })
    );

    if (hodList.length === 0) {
      const filter = getTenantFilter(req);
      const depts = await Department.find(filter);
      hodList = depts.map((d, idx) => ({
        id: d._id,
        name: d.hod && d.hod !== 'Head of Department' ? d.hod : `Dr. ${d.code} HOD Officer`,
        role: 'teacher',
        designation: 'Head of Department (HOD)',
        department: d.name,
        employeeId: `HOD-${d.code}-001`,
        email: d.contactEmail || `hod.${d.code.toLowerCase()}@college.edu`,
        mobileNumber: d.contactNumber || '9876543210',
        whatsappNumber: d.contactNumber || '9876543210',
        subject: 'Department Administration'
      }));
    }

    res.json(hodList);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching HOD contacts', error: error.message });
  }
};

// Get My Department HOD Contact (Tenant Scoped)
export const getMyHODContact = async (req, res) => {
  try {
    const { department } = req.query;
    const targetDept = department || 'Information Technology';
    const tenantFilter = getTenantFilter(req);

    let hodTeacher = await Teacher.findOne({ ...tenantFilter, department: targetDept, designation: { $regex: /HOD|Head/i } });
    if (!hodTeacher) {
      hodTeacher = await Teacher.findOne({ ...tenantFilter, department: targetDept });
    }

    if (hodTeacher) {
      const u = await User.findOne({ email: hodTeacher.email, ...(hodTeacher.collegeId ? { collegeId: hodTeacher.collegeId } : {}) }) || {};
      return res.json({
        id: hodTeacher._id,
        name: hodTeacher.name,
        role: 'teacher',
        designation: `HOD — ${targetDept}`,
        department: targetDept,
        employeeId: hodTeacher.employeeId || 'HOD-001',
        email: hodTeacher.email || u.email || 'hod@college.edu',
        mobileNumber: hodTeacher.phone || u.phone || '9876543210',
        whatsappNumber: hodTeacher.phone || u.phone || '9876543210',
        subject: hodTeacher.subject || 'Department Administration'
      });
    }

    const deptDoc = await Department.findOne({ ...tenantFilter, name: targetDept });
    res.json({
      id: deptDoc?._id || 'fallback-hod',
      name: deptDoc?.hod || `Dr. ${targetDept} HOD Officer`,
      role: 'teacher',
      designation: `HOD — ${targetDept}`,
      department: targetDept,
      employeeId: 'HOD-DEPT-001',
      email: deptDoc?.contactEmail || 'hod@college.edu',
      mobileNumber: deptDoc?.contactNumber || '9876543210',
      whatsappNumber: deptDoc?.contactNumber || '9876543210',
      subject: 'Department Administration'
    });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching My HOD contact', error: error.message });
  }
};
