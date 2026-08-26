import React, { useState } from 'react';
import AdminLayout from '../../components/admin/AdminLayout';
import AdminPageHeader from '../../components/admin/AdminPageHeader';
import AdminCard from '../../components/admin/AdminCard';
import api from '../../services/api';
import { MASTER_DEPARTMENTS } from '../../config/constants';

const AddStudent = () => {
  const [formData, setFormData] = useState({
    name: '',
    rollNo: '',
    course: 'BSc IT',
    semester: 'Semester V',
    email: '',
    phone: '',
    department: MASTER_DEPARTMENTS[0],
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

    if (!formData.name.trim() || !formData.rollNo.trim()) {
      setMessage({ type: 'danger', text: 'Full Name and Roll Number are required.' });
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.post('/admin/students', formData);
      const studentData = res.data.student || res.data;

      setMessage({
        type: 'success',
        text: res.data.message || `Student "${studentData.name}" enrolled successfully!`,
        details: {
          name: studentData.name,
          rollNo: studentData.rollNo,
          studentId: studentData.studentId,
          username: studentData.username,
          course: studentData.course || formData.course,
          department: studentData.department || formData.department
        }
      });

      setFormData({
        name: '',
        rollNo: '',
        course: 'BSc IT',
        semester: 'Semester V',
        email: '',
        phone: '',
        department: MASTER_DEPARTMENTS[0],
        username: '',
        password: ''
      });
      setSubmitting(false);
    } catch (err) {
      console.error('Error creating student:', err);
      const errMsg = err.response?.data?.message || 'Failed to create student account.';
      setMessage({ type: 'danger', text: errMsg });
      setSubmitting(false);
    }
  };

  return (
    <AdminLayout>
      <AdminPageHeader icon="➕" title="Enroll New Student" subtitle="Add new student record & login credentials into MongoDB" />

      {message.text && (
        <div style={{ marginBottom: '20px' }}>
          <div className={`admin-badge ${message.type === 'success' ? 'admin-badge-success' : 'admin-badge-danger'}`} style={{ width: '100%', padding: '14px 18px', fontSize: '0.9rem', borderRadius: '12px' }}>
            {message.type === 'success' ? '✅' : '⚠️'} {message.text}
          </div>

          {message.details && (
            <div style={{ background: '#f0fdf4', border: '1.5px solid #86efac', padding: '16px 20px', borderRadius: '14px', marginTop: '12px', color: '#14532d', fontSize: '0.88rem', lineHeight: '1.6' }}>
              <p style={{ margin: 0, fontWeight: 800 }}>🎉 Enrolled Student Summary (Saved in MongoDB):</p>
              <ul style={{ margin: '8px 0 0', paddingLeft: '20px' }}>
                <li><strong>Full Name:</strong> {message.details.name}</li>
                <li><strong>Roll Number:</strong> {message.details.rollNo}</li>
                <li><strong>Student ID:</strong> {message.details.studentId}</li>
                <li><strong>Login Username:</strong> <code>{message.details.username}</code></li>
                <li><strong>Course & Dept:</strong> {message.details.course} ({message.details.department})</li>
              </ul>
            </div>
          )}
        </div>
      )}

      <AdminCard title="✍️ Student Enrollment Form" style={{ maxWidth: '750px', margin: '0 auto 30px' }}>
        <form onSubmit={handleSubmit}>
          <div className="admin-grid-2">
            <div className="admin-form-group">
              <label className="admin-label">Full Name *</label>
              <input type="text" className="admin-input" name="name" placeholder="e.g. Rahul Sharma" value={formData.name} onChange={handleChange} required />
            </div>
            <div className="admin-form-group">
              <label className="admin-label">Roll Number *</label>
              <input type="text" className="admin-input" name="rollNo" placeholder="e.g. IT-108" value={formData.rollNo} onChange={handleChange} required />
            </div>
          </div>

          <div className="admin-grid-2">
            <div className="admin-form-group">
              <label className="admin-label">Course Program</label>
              <select name="course" className="admin-select" value={formData.course} onChange={handleChange}>
                <option value="BSc IT">BSc IT</option>
                <option value="BSc Computer Science">BSc Computer Science</option>
                <option value="BCom Accounting">BCom Accounting</option>
                <option value="BSc Microbiology">BSc Microbiology</option>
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
              <label className="admin-label">Email Address (Optional)</label>
              <input type="email" className="admin-input" name="email" placeholder="student@college.edu" value={formData.email} onChange={handleChange} />
            </div>
            <div className="admin-form-group">
              <label className="admin-label">Phone Number (Optional)</label>
              <input type="text" className="admin-input" name="phone" placeholder="9876543210" value={formData.phone} onChange={handleChange} />
            </div>
          </div>

          <div className="admin-grid-2">
            <div className="admin-form-group">
              <label className="admin-label">Login Username (Optional)</label>
              <input type="text" className="admin-input" name="username" placeholder="Auto-generated if blank (e.g. it-108)" value={formData.username} onChange={handleChange} />
            </div>
            <div className="admin-form-group">
              <label className="admin-label">Initial Password (Optional)</label>
              <input type="password" className="admin-input" name="password" placeholder="Default: 1234" value={formData.password} onChange={handleChange} />
            </div>
          </div>

          <button type="submit" disabled={submitting} className="admin-btn admin-btn-primary" style={{ marginTop: '10px' }}>
            {submitting ? 'Enrolling...' : '💾 Create Student Account'}
          </button>
        </form>
      </AdminCard>
    </AdminLayout>
  );
};

export default AddStudent;
