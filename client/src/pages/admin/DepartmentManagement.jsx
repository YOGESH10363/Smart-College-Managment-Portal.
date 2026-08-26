import React, { useState, useEffect } from 'react';
import AdminLayout from '../../components/admin/AdminLayout';
import AdminPageHeader from '../../components/admin/AdminPageHeader';
import AdminCard from '../../components/admin/AdminCard';
import api from '../../services/api';
import Loading from '../../components/Loading';

const DepartmentManagement = () => {
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingDept, setEditingDept] = useState(null);
  const [message, setMessage] = useState({ type: '', text: '' });

  const [formData, setFormData] = useState({
    name: '',
    code: '',
    hod: 'Prof. Head of Dept',
    hodContact: '9123456780',
    contactEmail: 'dept@college.edu',
    contactNumber: '022-28901234',
    coursesOffered: 'BSc, MSc',
    status: 'active',
    description: ''
  });

  useEffect(() => {
    fetchDepartments();
  }, []);

  const fetchDepartments = async () => {
    try {
      setLoading(true);
      const res = await api.get('/departments');
      setDepartments(res.data || []);
      setLoading(false);
    } catch (err) {
      console.error('Error fetching departments:', err);
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage({ type: '', text: '' });

    if (!formData.name.trim() || !formData.code.trim()) {
      setMessage({ type: 'danger', text: 'Department Name and Code are required.' });
      return;
    }

    try {
      if (editingDept) {
        await api.put(`/departments/${editingDept._id}`, formData);
        setMessage({ type: 'success', text: `Department "${formData.name}" updated successfully in MongoDB!` });
      } else {
        await api.post('/departments', formData);
        setMessage({ type: 'success', text: `Department "${formData.name}" created successfully in MongoDB!` });
      }
      resetForm();
      fetchDepartments();
    } catch (err) {
      setMessage({ type: 'danger', text: err.response?.data?.message || 'Error saving department.' });
    }
  };

  const handleToggleStatus = async (dept) => {
    try {
      await api.patch(`/departments/${dept._id}/status`);
      setMessage({ type: 'success', text: `Status changed for department ${dept.name}!` });
      fetchDepartments();
    } catch (err) {
      setMessage({ type: 'danger', text: 'Failed to update department status.' });
    }
  };

  const startEdit = (dept) => {
    setEditingDept(dept);
    setFormData({
      name: dept.name,
      code: dept.code,
      hod: dept.hod || 'Prof. Head of Dept',
      hodContact: dept.hodContact || '',
      contactEmail: dept.contactEmail || '',
      contactNumber: dept.contactNumber || '',
      coursesOffered: Array.isArray(dept.coursesOffered) ? dept.coursesOffered.join(', ') : (dept.coursesOffered || ''),
      status: dept.status || 'active',
      description: dept.description || ''
    });
    setShowForm(true);
  };

  const resetForm = () => {
    setFormData({
      name: '',
      code: '',
      hod: 'Prof. Head of Dept',
      hodContact: '9123456780',
      contactEmail: 'dept@college.edu',
      contactNumber: '022-28901234',
      coursesOffered: 'BSc, MSc',
      status: 'active',
      description: ''
    });
    setEditingDept(null);
    setShowForm(false);
  };

  return (
    <AdminLayout>
      <AdminPageHeader
        icon="🏛️"
        title="Academic Department Management"
        subtitle="Manage master college academic departments, HOD assignments, courses offered & active status"
        extraAction={
          <button
            onClick={() => { resetForm(); setShowForm(!showForm); }}
            className={`admin-btn ${showForm ? 'admin-btn-secondary' : 'admin-btn-success'}`}
          >
            {showForm ? '❌ Close Form' : '➕ Add New Department'}
          </button>
        }
      />

      {message.text && (
        <div className={`admin-badge ${message.type === 'success' ? 'admin-badge-success' : 'admin-badge-danger'}`} style={{ width: '100%', padding: '12px 18px', marginBottom: '20px', fontSize: '0.88rem', borderRadius: '12px' }}>
          {message.type === 'success' ? '✅' : '⚠️'} {message.text}
        </div>
      )}

      {/* Add / Edit Department Form */}
      {showForm && (
        <AdminCard title={editingDept ? `✏️ Edit Department: ${editingDept.name}` : '➕ Add Academic Department'} style={{ borderTop: '4px solid #16a34a' }}>
          <form onSubmit={handleSubmit}>
            <div className="admin-grid-2">
              <div className="admin-form-group">
                <label className="admin-label">Department Name *</label>
                <input type="text" className="admin-input" name="name" placeholder="e.g. Microbiology" value={formData.name} onChange={handleInputChange} required />
              </div>
              <div className="admin-form-group">
                <label className="admin-label">Department Code *</label>
                <input type="text" className="admin-input" name="code" placeholder="e.g. MICRO" value={formData.code} onChange={handleInputChange} required />
              </div>
            </div>

            <div className="admin-grid-3">
              <div className="admin-form-group">
                <label className="admin-label">Head of Department (HOD) Name</label>
                <input type="text" className="admin-input" name="hod" value={formData.hod} onChange={handleInputChange} />
              </div>
              <div className="admin-form-group">
                <label className="admin-label">HOD Contact Phone</label>
                <input type="text" className="admin-input" name="hodContact" value={formData.hodContact} onChange={handleInputChange} />
              </div>
              <div className="admin-form-group">
                <label className="admin-label">Department Official Email</label>
                <input type="email" className="admin-input" name="contactEmail" value={formData.contactEmail} onChange={handleInputChange} />
              </div>
            </div>

            <div className="admin-grid-2">
              <div className="admin-form-group">
                <label className="admin-label">Courses Offered (Comma Separated)</label>
                <input type="text" className="admin-input" name="coursesOffered" placeholder="e.g. BSc IT, MSc IT" value={formData.coursesOffered} onChange={handleInputChange} />
              </div>
              <div className="admin-form-group">
                <label className="admin-label">Department Status</label>
                <select className="admin-select" name="status" value={formData.status} onChange={handleInputChange}>
                  <option value="active">Active Department</option>
                  <option value="inactive">Inactive Department</option>
                </select>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
              <button type="submit" className="admin-btn admin-btn-primary">
                {editingDept ? 'Update Department in MongoDB' : 'Save Department to MongoDB'}
              </button>
              <button type="button" className="admin-btn admin-btn-secondary" onClick={resetForm}>
                Cancel
              </button>
            </div>
          </form>
        </AdminCard>
      )}

      {/* Department Roster Table */}
      <AdminCard title={`🏛️ Master Academic Departments (${departments.length})`}>
        {loading ? (
          <Loading message="Loading departments..." />
        ) : (
          <div className="admin-table-responsive">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Code</th>
                  <th>Department Name</th>
                  <th>HOD & Contact</th>
                  <th>Official Email</th>
                  <th>Courses Offered</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {departments.length > 0 ? (
                  departments.map((d) => (
                    <tr key={d._id}>
                      <td><code>{d.code}</code></td>
                      <td><strong>{d.name}</strong></td>
                      <td>
                        <strong>{d.hod || 'Prof. HOD'}</strong>
                        {d.hodContact && <small style={{ display: 'block', color: '#64748b' }}>📱 {d.hodContact}</small>}
                      </td>
                      <td>{d.contactEmail || 'dept@college.edu'}</td>
                      <td>
                        <span className="admin-badge admin-badge-info">
                          {Array.isArray(d.coursesOffered) ? d.coursesOffered.join(', ') : (d.coursesOffered || 'Degree Courses')}
                        </span>
                      </td>
                      <td>
                        <button onClick={() => handleToggleStatus(d)} className={`admin-badge ${d.status !== 'inactive' ? 'admin-badge-success' : 'admin-badge-danger'}`} style={{ cursor: 'pointer', border: 'none' }}>
                          {d.status !== 'inactive' ? 'ACTIVE' : 'INACTIVE'}
                        </button>
                      </td>
                      <td>
                        <button onClick={() => startEdit(d)} className="admin-btn admin-btn-secondary admin-btn-sm">
                          ✏️ Edit
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="7" style={{ textAlign: 'center', padding: '30px' }}>No academic departments found.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </AdminCard>
    </AdminLayout>
  );
};

export default DepartmentManagement;
