import Department from '../models/Department.js';
import { extractCollegeId, getTenantFilter, verifyTenantAccess } from '../utils/tenantHelper.js';

export const getDepartments = async (req, res) => {
  try {
    const filter = getTenantFilter(req);
    const list = await Department.find(filter).sort({ name: 1 });
    res.json(list);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching departments', error: error.message });
  }
};

export const createDepartment = async (req, res) => {
  try {
    const { name, code, hod, hodContact, contactEmail, contactNumber, coursesOffered, status, description, collegeId: bodyCollegeId } = req.body;
    const targetCollegeId = bodyCollegeId || extractCollegeId(req);

    if (!name || !code) {
      return res.status(400).json({ message: 'Department Name and Code are required' });
    }
    const dept = new Department({
      name,
      code: code.toUpperCase(),
      collegeId: targetCollegeId,
      hod,
      hodContact,
      contactEmail,
      contactNumber,
      coursesOffered: Array.isArray(coursesOffered) ? coursesOffered : (coursesOffered ? coursesOffered.split(',') : []),
      status: status || 'active',
      description
    });
    const saved = await dept.save();
    res.status(201).json(saved);
  } catch (error) {
    res.status(500).json({ message: 'Error creating department', error: error.message });
  }
};

export const updateDepartment = async (req, res) => {
  try {
    const dept = await Department.findById(req.params.id);
    if (!dept) return res.status(404).json({ message: 'Department not found' });
    if (!verifyTenantAccess(dept, req, res)) return;

    const updated = await Department.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: 'Error updating department', error: error.message });
  }
};

export const toggleDepartmentStatus = async (req, res) => {
  try {
    const dept = await Department.findById(req.params.id);
    if (!dept) return res.status(404).json({ message: 'Department not found' });
    if (!verifyTenantAccess(dept, req, res)) return;

    dept.status = dept.status === 'active' ? 'inactive' : 'active';
    await dept.save();
    res.json({ message: `Department ${dept.name} is now ${dept.status}`, department: dept });
  } catch (error) {
    res.status(500).json({ message: 'Error toggling department status', error: error.message });
  }
};

export const deleteDepartment = async (req, res) => {
  try {
    const dept = await Department.findById(req.params.id);
    if (!dept) return res.status(404).json({ message: 'Department not found' });
    if (!verifyTenantAccess(dept, req, res)) return;

    await Department.findByIdAndDelete(req.params.id);
    res.json({ message: 'Department deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting department', error: error.message });
  }
};
