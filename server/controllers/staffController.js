import Staff from '../models/Staff.js';
import { extractCollegeId, getTenantFilter, verifyTenantAccess } from '../utils/tenantHelper.js';

export const getStaff = async (req, res) => {
  try {
    const filter = getTenantFilter(req);
    const list = await Staff.find(filter).sort({ createdAt: -1 });
    res.json(list);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching staff members', error: error.message });
  }
};

export const createStaff = async (req, res) => {
  try {
    const { staffId, name, email, phone, department, designation, joiningDate, address, collegeId: bodyCollegeId } = req.body;
    const targetCollegeId = bodyCollegeId || extractCollegeId(req);

    if (!staffId || !name || !email || !designation) {
      return res.status(400).json({ message: 'Staff ID, Name, Email, and Designation are required' });
    }
    const staff = new Staff({
      staffId,
      collegeId: targetCollegeId,
      name,
      email,
      phone,
      department,
      designation,
      joiningDate,
      address
    });
    const saved = await staff.save();
    res.status(201).json(saved);
  } catch (error) {
    res.status(500).json({ message: 'Error adding staff', error: error.message });
  }
};

export const updateStaff = async (req, res) => {
  try {
    const staff = await Staff.findById(req.params.id);
    if (!staff) return res.status(404).json({ message: 'Staff record not found' });
    if (!verifyTenantAccess(staff, req, res)) return;

    const updated = await Staff.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: 'Error updating staff', error: error.message });
  }
};

export const deleteStaff = async (req, res) => {
  try {
    const staff = await Staff.findById(req.params.id);
    if (!staff) return res.status(404).json({ message: 'Staff record not found' });
    if (!verifyTenantAccess(staff, req, res)) return;

    await Staff.findByIdAndDelete(req.params.id);
    res.json({ message: 'Staff record deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting staff', error: error.message });
  }
};
