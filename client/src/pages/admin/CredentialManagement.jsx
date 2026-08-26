import React, { useState, useEffect } from 'react';
import AdminLayout from '../../components/admin/AdminLayout';
import AdminPageHeader from '../../components/admin/AdminPageHeader';
import AdminCard from '../../components/admin/AdminCard';
import api from '../../services/api';
import Loading from '../../components/Loading';

const CredentialManagement = () => {
  const [credentials, setCredentials] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedUser, setSelectedUser] = useState(null);
  const [newPassword, setNewPassword] = useState('');
  const [message, setMessage] = useState({ type: '', text: '' });

  useEffect(() => {
    fetchCredentials();
  }, []);

  const fetchCredentials = async () => {
    try {
      setLoading(true);
      const res = await api.get('/users');
      setCredentials(res.data || []);
      setLoading(false);
    } catch (err) {
      console.error('Error fetching credentials:', err);
      setLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (!selectedUser || !newPassword) return;

    try {
      await api.put(`/users/${selectedUser._id}/reset-password`, { newPassword });
      setMessage({ type: 'success', text: `Passcode for ${selectedUser.name} (@${selectedUser.username}) successfully updated & hashed with bcryptjs!` });
      setSelectedUser(null);
      setNewPassword('');
    } catch (err) {
      setMessage({ type: 'danger', text: err.response?.data?.message || 'Failed to reset password.' });
    }
  };

  return (
    <AdminLayout>
      <AdminPageHeader icon="🔑" title="Portal Credential Management" subtitle="Dynamic overview of MongoDB user accounts, status & secure password reset desk" />

      {message.text && (
        <div className={`admin-badge ${message.type === 'success' ? 'admin-badge-success' : 'admin-badge-danger'}`} style={{ width: '100%', padding: '12px 18px', marginBottom: '20px', fontSize: '0.88rem', borderRadius: '12px' }}>
          {message.type === 'success' ? '✅' : '⚠️'} {message.text}
        </div>
      )}

      {selectedUser && (
        <AdminCard title={`🔑 Reset Passcode: ${selectedUser.name} (@${selectedUser.username})`} style={{ maxWidth: '550px', margin: '0 auto 24px', borderTop: '4px solid #7e22ce' }}>
          <form onSubmit={handleResetPassword}>
            <div className="admin-form-group">
              <label className="admin-label">New Account Password (Min 4 chars) *</label>
              <input type="password" className="admin-input" placeholder="Enter new password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} required />
            </div>
            <div style={{ display: 'flex', gap: '10px' }}>
              <button type="submit" className="admin-btn admin-btn-primary">
                🔒 Hash & Update Passcode
              </button>
              <button type="button" className="admin-btn admin-btn-secondary" onClick={() => setSelectedUser(null)}>
                Cancel
              </button>
            </div>
          </form>
        </AdminCard>
      )}

      <AdminCard title={`🔐 Registered Portal Accounts (${credentials.length})`}>
        {loading ? (
          <Loading message="Loading MongoDB credential registry..." />
        ) : (
          <div className="admin-table-responsive">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>User Name</th>
                  <th>Assigned Role</th>
                  <th>Username</th>
                  <th>Account Status</th>
                  <th>Security Passcode Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {credentials.length > 0 ? (
                  credentials.map((c) => (
                    <tr key={c._id}>
                      <td><strong>{c.name}</strong></td>
                      <td><span className="admin-badge admin-badge-purple">{c.role.toUpperCase()}</span></td>
                      <td><code>@{c.username}</code></td>
                      <td>
                        <span className={`admin-badge ${c.status === 'active' ? 'admin-badge-success' : 'admin-badge-danger'}`}>
                          {c.status.toUpperCase()}
                        </span>
                      </td>
                      <td><span className="admin-badge admin-badge-info">🔒 BCRYPT ENCRYPTED</span></td>
                      <td>
                        <button onClick={() => setSelectedUser(c)} className="admin-btn admin-btn-primary admin-btn-sm">
                          🔑 Reset Password
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="6" style={{ textAlign: 'center', padding: '30px' }}>
                      No credentials registered in MongoDB.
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

export default CredentialManagement;
