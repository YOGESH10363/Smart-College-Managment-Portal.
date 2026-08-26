import React, { useState } from 'react';
import AdminLayout from '../../components/admin/AdminLayout';
import AdminPageHeader from '../../components/admin/AdminPageHeader';
import AdminCard from '../../components/admin/AdminCard';
import api from '../../services/api';

const CreateUser = () => {
  const [formData, setFormData] = useState({
    name: '',
    username: '',
    password: '',
    role: 'student',
    rollNo: '',
    employeeId: '',
    department: 'Information Technology'
  });

  const [message, setMessage] = useState({ type: '', text: '' });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage({ type: '', text: '' });

    try {
      const res = await api.post('/admin/users', formData);
      setMessage({ type: 'success', text: `User account "${res.data.username}" created successfully!` });
      setFormData({
        name: '',
        username: '',
        password: '',
        role: 'student',
        rollNo: '',
        employeeId: '',
        department: 'Information Technology'
      });
    } catch (err) {
      setMessage({ type: 'danger', text: err.response?.data?.message || 'Error creating user account.' });
    }
  };

  return (
    <AdminLayout>
      <AdminPageHeader icon="➕" title="Create Portal User Account" subtitle="Create role-based login credentials for Student, Teacher, Office, Librarian or Exam Dept" />

      {message.text && (
        <div className={`admin-badge ${message.type === 'success' ? 'admin-badge-success' : 'admin-badge-danger'}`} style={{ width: '100%', padding: '12px', marginBottom: '20px', fontSize: '0.88rem' }}>
          {message.type === 'success' ? '✅' : '⚠️'} {message.text}
        </div>
      )}

      <AdminCard title="✍️ New User Account Creation" style={{ maxWidth: '650px', margin: '0 auto 30px' }}>
        <form onSubmit={handleSubmit}>
          <div className="admin-form-group">
            <label className="admin-label">Full Name *</label>
            <input type="text" className="admin-input" name="name" placeholder="e.g. Ramesh Patil" value={formData.name} onChange={handleChange} required />
          </div>

          <div className="admin-grid-2">
            <div className="admin-form-group">
              <label className="admin-label">Portal Username *</label>
              <input type="text" className="admin-input" name="username" placeholder="e.g. ramesh.patil" value={formData.username} onChange={handleChange} required />
            </div>
            <div className="admin-form-group">
              <label className="admin-label">Account Password *</label>
              <input type="password" className="admin-input" name="password" placeholder="Password" value={formData.password} onChange={handleChange} required />
            </div>
          </div>

          <div className="admin-grid-2">
            <div className="admin-form-group">
              <label className="admin-label">Assigned Role *</label>
              <select name="role" className="admin-select" value={formData.role} onChange={handleChange} required>
                <option value="student">Student</option>
                <option value="teacher">Teaching Faculty</option>
                <option value="office">Office Staff</option>
                <option value="librarian">Librarian</option>
                <option value="exam_department">Exam Department</option>
                <option value="admin">Executive Admin</option>
              </select>
            </div>
            <div className="admin-form-group">
              <label className="admin-label">Roll No / Employee ID</label>
              <input type="text" className="admin-input" name={formData.role === 'student' ? 'rollNo' : 'employeeId'} placeholder="e.g. IT-101 or EMP-201" value={formData.role === 'student' ? formData.rollNo : formData.employeeId} onChange={handleChange} />
            </div>
          </div>

          <button type="submit" className="admin-btn admin-btn-primary" style={{ marginTop: '10px' }}>
            💾 Create Account in Database
          </button>
        </form>
      </AdminCard>
    </AdminLayout>
  );
};

export default CreateUser;
