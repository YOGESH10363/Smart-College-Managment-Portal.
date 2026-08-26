import React, { useState, useEffect } from 'react';
import AdminLayout from '../../components/admin/AdminLayout';
import AdminPageHeader from '../../components/admin/AdminPageHeader';
import AdminCard from '../../components/admin/AdminCard';
import api from '../../services/api';
import Loading from '../../components/Loading';
import { MASTER_DEPARTMENTS } from '../../config/constants';

const UserManagement = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [message, setMessage] = useState({ type: '', text: '' });

  // Modal State
  const [editingUser, setEditingUser] = useState(null);
  const [editFormData, setEditFormData] = useState({});
  const [resetModalUser, setResetModalUser] = useState(null);
  const [newPassword, setNewPassword] = useState('');

  useEffect(() => {
    fetchUsers();
  }, [roleFilter]);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const res = await api.get(`/users?role=${roleFilter}`);
      setUsers(res.data || []);
      setLoading(false);
    } catch (err) {
      console.error('Error fetching user accounts:', err);
      setLoading(false);
    }
  };

  const handleStartEdit = (user) => {
    setEditingUser(user);
    setEditFormData({
      name: user.name || '',
      email: user.email || '',
      phone: user.phone || '',
      status: user.status || 'active',
      role: user.role || 'student',
      department: user.department || MASTER_DEPARTMENTS[0],
      staffType: user.staffType || 'teaching',
      studentId: user.studentId || '',
      rollNo: user.rollNo || '',
      course: user.course || 'BSc IT',
      semester: user.semester || 'Semester V',
      division: user.division || 'A',
      employeeId: user.employeeId || '',
      subject: user.subject || ''
    });
  };

  const handleSaveUserUpdate = async (e) => {
    e.preventDefault();
    setMessage({ type: '', text: '' });

    try {
      const res = await api.put(`/users/${editingUser._id}`, editFormData);
      setMessage({ type: 'success', text: `User "${editFormData.name}" updated successfully in MongoDB!` });
      setEditingUser(null);
      fetchUsers();
    } catch (err) {
      setMessage({ type: 'danger', text: err.response?.data?.message || 'Failed to update user.' });
    }
  };

  const handleToggleStatus = async (user) => {
    try {
      await api.put(`/users/${user._id}/status`);
      setMessage({ type: 'success', text: `Status toggled for ${user.username}!` });
      fetchUsers();
    } catch (err) {
      setMessage({ type: 'danger', text: 'Failed to change status.' });
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (!resetModalUser || !newPassword) return;

    try {
      await api.put(`/users/${resetModalUser._id}/reset-password`, { newPassword });
      setMessage({ type: 'success', text: `Password for "${resetModalUser.username}" reset successfully!` });
      setResetModalUser(null);
      setNewPassword('');
    } catch (err) {
      setMessage({ type: 'danger', text: err.response?.data?.message || 'Error resetting password.' });
    }
  };

  const handleDeleteUser = async (id, username) => {
    if (!window.confirm(`Are you sure you want to remove user "${username}" from MongoDB?`)) return;
    try {
      await api.delete(`/users/${id}`);
      setMessage({ type: 'success', text: `User account "${username}" removed.` });
      fetchUsers();
    } catch (err) {
      setMessage({ type: 'danger', text: 'Error deleting user.' });
    }
  };

  const filteredUsers = users.filter(u =>
    u.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    u.username?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    u.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    u.role?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <AdminLayout>
      <AdminPageHeader
        icon="👥"
        title="User Account Management"
        subtitle="Manage live portal accounts, roles, credentials & permissions across MongoDB"
      />

      {message.text && (
        <div className={`admin-badge ${message.type === 'success' ? 'admin-badge-success' : 'admin-badge-danger'}`} style={{ width: '100%', padding: '12px 18px', marginBottom: '20px', fontSize: '0.88rem', borderRadius: '12px' }}>
          {message.type === 'success' ? '✅' : '⚠️'} {message.text}
        </div>
      )}

      {/* Edit User Modal */}
      {editingUser && (
        <AdminCard title={`✏️ Edit User: ${editingUser.name} (@${editingUser.username})`} style={{ borderTop: '4px solid #9333ea', background: '#fcfaff' }}>
          <form onSubmit={handleSaveUserUpdate}>
            <div className="admin-grid-3">
              <div className="admin-form-group">
                <label className="admin-label">Full Name *</label>
                <input type="text" className="admin-input" value={editFormData.name} onChange={(e) => setEditFormData({ ...editFormData, name: e.target.value })} required />
              </div>
              <div className="admin-form-group">
                <label className="admin-label">Email Address</label>
                <input type="email" className="admin-input" value={editFormData.email} onChange={(e) => setEditFormData({ ...editFormData, email: e.target.value })} />
              </div>
              <div className="admin-form-group">
                <label className="admin-label">Phone Number</label>
                <input type="text" className="admin-input" value={editFormData.phone} onChange={(e) => setEditFormData({ ...editFormData, phone: e.target.value })} />
              </div>
            </div>

            <div className="admin-grid-3">
              <div className="admin-form-group">
                <label className="admin-label">Department *</label>
                <select className="admin-select" value={editFormData.department} onChange={(e) => setEditFormData({ ...editFormData, department: e.target.value })}>
                  {MASTER_DEPARTMENTS.map((d, idx) => (
                    <option key={idx} value={d}>{d}</option>
                  ))}
                </select>
              </div>
              <div className="admin-form-group">
                <label className="admin-label">Account Status</label>
                <select className="admin-select" value={editFormData.status} onChange={(e) => setEditFormData({ ...editFormData, status: e.target.value })}>
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
              </div>
              <div className="admin-form-group">
                <label className="admin-label">User Role</label>
                <select className="admin-select" value={editFormData.role} onChange={(e) => setEditFormData({ ...editFormData, role: e.target.value })}>
                  <option value="student">Student</option>
                  <option value="teacher">Teaching Faculty</option>
                  <option value="librarian">Librarian</option>
                  <option value="office">Office Staff</option>
                  <option value="exam_department">Exam Department</option>
                  <option value="admin">Executive Admin</option>
                </select>
              </div>
            </div>

            {/* Role Specific Fields */}
            {editFormData.role === 'student' && (
              <div className="admin-grid-3" style={{ background: '#f0fdf4', padding: '16px', borderRadius: '14px', border: '1px solid #bbf7d0', marginBottom: '18px' }}>
                <div className="admin-form-group" style={{ margin: 0 }}>
                  <label className="admin-label">Student ID</label>
                  <input type="text" className="admin-input" value={editFormData.studentId} onChange={(e) => setEditFormData({ ...editFormData, studentId: e.target.value })} />
                </div>
                <div className="admin-form-group" style={{ margin: 0 }}>
                  <label className="admin-label">Roll Number</label>
                  <input type="text" className="admin-input" value={editFormData.rollNo} onChange={(e) => setEditFormData({ ...editFormData, rollNo: e.target.value })} />
                </div>
                <div className="admin-form-group" style={{ margin: 0 }}>
                  <label className="admin-label">Course & Semester</label>
                  <input type="text" className="admin-input" value={editFormData.course} onChange={(e) => setEditFormData({ ...editFormData, course: e.target.value })} />
                </div>
              </div>
            )}

            {editFormData.role === 'teacher' && (
              <div className="admin-grid-3" style={{ background: '#eff6ff', padding: '16px', borderRadius: '14px', border: '1px solid #bfdbfe', marginBottom: '18px' }}>
                <div className="admin-form-group" style={{ margin: 0 }}>
                  <label className="admin-label">Employee ID</label>
                  <input type="text" className="admin-input" value={editFormData.employeeId} onChange={(e) => setEditFormData({ ...editFormData, employeeId: e.target.value })} />
                </div>
                <div className="admin-form-group" style={{ margin: 0 }}>
                  <label className="admin-label">Staff Classification</label>
                  <select className="admin-select" value={editFormData.staffType} onChange={(e) => setEditFormData({ ...editFormData, staffType: e.target.value })}>
                    <option value="teaching">Teaching Staff</option>
                    <option value="non-teaching">Non-Teaching Staff</option>
                  </select>
                </div>
                <div className="admin-form-group" style={{ margin: 0 }}>
                  <label className="admin-label">Primary Subject</label>
                  <input type="text" className="admin-input" value={editFormData.subject} onChange={(e) => setEditFormData({ ...editFormData, subject: e.target.value })} />
                </div>
              </div>
            )}

            <div style={{ display: 'flex', gap: '10px' }}>
              <button type="submit" className="admin-btn admin-btn-primary">
                💾 Save Changes to MongoDB
              </button>
              <button type="button" className="admin-btn admin-btn-secondary" onClick={() => setEditingUser(null)}>
                Cancel
              </button>
            </div>
          </form>
        </AdminCard>
      )}

      {/* Reset Password Modal */}
      {resetModalUser && (
        <AdminCard title={`🔑 Reset Password: ${resetModalUser.name} (@${resetModalUser.username})`} style={{ maxWidth: '500px', margin: '0 auto 24px', borderTop: '4px solid #ef4444' }}>
          <form onSubmit={handleResetPassword}>
            <div className="admin-form-group">
              <label className="admin-label">Enter New Password *</label>
              <input type="password" className="admin-input" placeholder="New password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} required />
            </div>
            <div style={{ display: 'flex', gap: '10px' }}>
              <button type="submit" className="admin-btn admin-btn-danger">
                🔒 Hash & Update Password
              </button>
              <button type="button" className="admin-btn admin-btn-secondary" onClick={() => setResetModalUser(null)}>
                Cancel
              </button>
            </div>
          </form>
        </AdminCard>
      )}

      {/* Live Table */}
      <AdminCard
        title={`📋 All Registered Users (${filteredUsers.length})`}
        extraHeader={
          <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
            <select
              className="admin-select"
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              style={{ width: '160px', padding: '6px 12px', fontSize: '0.82rem' }}
            >
              <option value="all">🌐 All Roles</option>
              <option value="student">Student</option>
              <option value="teacher">Teacher</option>
              <option value="office">Office Staff</option>
              <option value="librarian">Librarian</option>
              <option value="exam_department">Exam Dept</option>
              <option value="admin">Executive Admin</option>
            </select>
            <input
              type="text"
              className="admin-input"
              placeholder="🔍 Search name, username..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{ width: '220px', padding: '6px 12px', fontSize: '0.82rem' }}
            />
          </div>
        }
      >
        {loading ? (
          <Loading message="Loading MongoDB user accounts..." />
        ) : (
          <div className="admin-table-responsive">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Full Name</th>
                  <th>Username</th>
                  <th>Role & Classification</th>
                  <th>Department</th>
                  <th>ID / Roll No</th>
                  <th>Contact Info</th>
                  <th>Status</th>
                  <th>Created Date</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.length > 0 ? (
                  filteredUsers.map((u) => (
                    <tr key={u._id}>
                      <td><strong>{u.name}</strong></td>
                      <td><code>@{u.username}</code></td>
                      <td>
                        <span className="admin-badge admin-badge-purple">{u.role.toUpperCase()}</span>
                        {u.role === 'teacher' && (
                          <span className={`admin-badge ${u.staffType === 'non-teaching' ? 'admin-badge-warning' : 'admin-badge-info'}`} style={{ marginLeft: '4px' }}>
                            {u.staffType === 'non-teaching' ? 'Non-Teaching' : 'Teaching'}
                          </span>
                        )}
                      </td>
                      <td>{u.department || 'General'}</td>
                      <td>{u.rollNo || u.studentId || u.employeeId || 'N/A'}</td>
                      <td>
                        <small style={{ display: 'block' }}>📧 {u.email || 'N/A'}</small>
                        <small style={{ display: 'block', color: '#64748b' }}>📱 {u.phone || 'N/A'}</small>
                      </td>
                      <td>
                        <button onClick={() => handleToggleStatus(u)} className={`admin-badge ${u.status === 'active' ? 'admin-badge-success' : 'admin-badge-danger'}`} style={{ cursor: 'pointer', border: 'none' }}>
                          {u.status === 'active' ? 'ACTIVE' : 'INACTIVE'}
                        </button>
                      </td>
                      <td><small>{new Date(u.createdAt || Date.now()).toLocaleDateString()}</small></td>
                      <td>
                        <div style={{ display: 'flex', gap: '4px' }}>
                          <button onClick={() => handleStartEdit(u)} className="admin-btn admin-btn-secondary admin-btn-sm">
                            ✏️ Edit
                          </button>
                          <button onClick={() => setResetModalUser(u)} className="admin-btn admin-btn-primary admin-btn-sm">
                            🔑 Reset
                          </button>
                          <button onClick={() => handleDeleteUser(u._id, u.username)} className="admin-btn admin-btn-danger admin-btn-sm">
                            🗑️
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="9" style={{ textAlign: 'center', padding: '30px' }}>
                      No user accounts found.
                    </td>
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

export default UserManagement;
