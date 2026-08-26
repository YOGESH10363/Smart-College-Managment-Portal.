import React, { useState } from 'react';
import AdminLayout from '../../components/admin/AdminLayout';
import AdminPageHeader from '../../components/admin/AdminPageHeader';
import AdminCard from '../../components/admin/AdminCard';
import api from '../../services/api';
import { MASTER_DEPARTMENTS } from '../../config/constants';

const AddTeacher = () => {
  const [formData, setFormData] = useState({
    name: '',
    employeeId: '',
    department: MASTER_DEPARTMENTS[0],
    designation: 'Assistant Professor',
    subject: 'Advanced Web Development',
    staffType: 'teaching',
    email: '',
    phone: '',
    username: '',
    password: ''
  });

  const [message, setMessage] = useState({ type: '', text: '', details: null });
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage({ type: '', text: '', details: null });

    if (!formData.name.trim() || !formData.employeeId.trim()) {
      setMessage({ type: 'danger', text: 'Full Name and Employee ID are required.' });
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.post('/admin/teachers', formData);
      const teacherData = res.data.teacher || res.data;

      setMessage({
        type: 'success',
        text: res.data.message || `Faculty member "${teacherData.name}" registered successfully!`,
        details: {
          name: teacherData.name,
          employeeId: teacherData.employeeId,
          username: teacherData.username,
          department: teacherData.department || formData.department,
          staffType: teacherData.staffType || formData.staffType
        }
      });

      setFormData({
        name: '',
        employeeId: '',
        department: MASTER_DEPARTMENTS[0],
        designation: 'Assistant Professor',
        subject: 'Advanced Web Development',
        staffType: 'teaching',
        email: '',
        phone: '',
        username: '',
        password: ''
      });
      setSubmitting(false);
    } catch (err) {
      console.error('Error creating teacher:', err);
      const errMsg = err.response?.data?.message || 'Failed to register teacher.';
      setMessage({ type: 'danger', text: errMsg });
      setSubmitting(false);
    }
  };

  return (
    <AdminLayout>
      <AdminPageHeader icon="👩‍🏫" title="Register Teaching / Non-Teaching Faculty" subtitle="Add new faculty credentials, department & staff classification into MongoDB" />

      {message.text && (
        <div style={{ marginBottom: '20px' }}>
          <div className={`admin-badge ${message.type === 'success' ? 'admin-badge-success' : 'admin-badge-danger'}`} style={{ width: '100%', padding: '14px 18px', fontSize: '0.9rem', borderRadius: '12px' }}>
            {message.type === 'success' ? '✅' : '⚠️'} {message.text}
          </div>

          {message.details && (
            <div style={{ background: '#f0fdf4', border: '1.5px solid #86efac', padding: '16px 20px', borderRadius: '14px', marginTop: '12px', color: '#14532d', fontSize: '0.88rem', lineHeight: '1.6' }}>
              <p style={{ margin: 0, fontWeight: 800 }}>🎉 Registered Faculty Summary (Saved in MongoDB):</p>
              <ul style={{ margin: '8px 0 0', paddingLeft: '20px' }}>
                <li><strong>Full Name:</strong> {message.details.name}</li>
                <li><strong>Employee ID:</strong> {message.details.employeeId}</li>
                <li><strong>Login Username:</strong> <code>{message.details.username}</code></li>
                <li><strong>Department:</strong> {message.details.department}</li>
                <li><strong>Staff Classification:</strong> <span className="admin-badge admin-badge-info">{message.details.staffType === 'non-teaching' ? 'Non-Teaching' : 'Teaching Staff'}</span></li>
              </ul>
            </div>
          )}
        </div>
      )}

      <AdminCard title="✍️ Faculty Registration Form" style={{ maxWidth: '750px', margin: '0 auto 30px' }}>
        <form onSubmit={handleSubmit}>
          <div className="admin-grid-2">
            <div className="admin-form-group">
              <label className="admin-label">Full Name *</label>
              <input type="text" className="admin-input" name="name" placeholder="e.g. Prof. Anjali Patel" value={formData.name} onChange={handleChange} required />
            </div>
            <div className="admin-form-group">
              <label className="admin-label">Employee ID *</label>
              <input type="text" className="admin-input" name="employeeId" placeholder="e.g. EMP-205" value={formData.employeeId} onChange={handleChange} required />
            </div>
          </div>

          <div className="admin-grid-2">
            <div className="admin-form-group">
              <label className="admin-label">Staff Classification *</label>
              <select name="staffType" className="admin-select" value={formData.staffType} onChange={handleChange} required>
                <option value="teaching">Teaching Staff</option>
                <option value="non-teaching">Non-Teaching Staff</option>
              </select>
            </div>
            <div className="admin-form-group">
              <label className="admin-label">Department *</label>
              <select name="department" className="admin-select" value={formData.department} onChange={handleChange}>
                {MASTER_DEPARTMENTS.map((dept, idx) => (
                  <option key={idx} value={dept}>{dept}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="admin-grid-2">
            <div className="admin-form-group">
              <label className="admin-label">Designation</label>
              <select name="designation" className="admin-select" value={formData.designation} onChange={handleChange}>
                <option value="Assistant Professor">Assistant Professor</option>
                <option value="Associate Professor">Associate Professor</option>
                <option value="Professor">Professor</option>
                <option value="Head of Department">Head of Department (HOD)</option>
                <option value="Administrative Officer">Administrative Officer</option>
              </select>
            </div>
            <div className="admin-form-group">
              <label className="admin-label">Primary Subject / Desk Responsibility *</label>
              <input type="text" className="admin-input" name="subject" placeholder="e.g. Database Systems or Office Administration" value={formData.subject} onChange={handleChange} required />
            </div>
          </div>

          <div className="admin-grid-2">
            <div className="admin-form-group">
              <label className="admin-label">Email Address (Optional)</label>
              <input type="email" className="admin-input" name="email" placeholder="faculty@college.edu" value={formData.email} onChange={handleChange} />
            </div>
            <div className="admin-form-group">
              <label className="admin-label">Phone Number (Optional)</label>
              <input type="text" className="admin-input" name="phone" placeholder="9123456789" value={formData.phone} onChange={handleChange} />
            </div>
          </div>

          <div className="admin-grid-2">
            <div className="admin-form-group">
              <label className="admin-label">Portal Username (Optional)</label>
              <input type="text" className="admin-input" name="username" placeholder="Auto-generated if blank (e.g. emp-205)" value={formData.username} onChange={handleChange} />
            </div>
            <div className="admin-form-group">
              <label className="admin-label">Initial Password (Optional)</label>
              <input type="password" className="admin-input" name="password" placeholder="Default: 1234" value={formData.password} onChange={handleChange} />
            </div>
          </div>

          <button type="submit" disabled={submitting} className="admin-btn admin-btn-primary" style={{ marginTop: '10px' }}>
            {submitting ? 'Registering...' : '💾 Register Faculty Member'}
          </button>
        </form>
      </AdminCard>
    </AdminLayout>
  );
};

export default AddTeacher;
