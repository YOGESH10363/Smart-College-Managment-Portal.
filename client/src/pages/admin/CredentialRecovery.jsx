import React, { useState } from 'react';
import AdminLayout from '../../components/admin/AdminLayout';
import AdminPageHeader from '../../components/admin/AdminPageHeader';
import AdminCard from '../../components/admin/AdminCard';

const CredentialRecovery = () => {
  const [username, setUsername] = useState('');
  const [message, setMessage] = useState({ type: '', text: '' });

  const handleReset = (e) => {
    e.preventDefault();
    if (!username) return;
    setMessage({ type: 'success', text: `Temporary password reset link generated for user "${username}"!` });
    setUsername('');
  };

  return (
    <AdminLayout>
      <AdminPageHeader icon="🛠️" title="Credential Recovery & Reset Desk" subtitle="Executive password recovery & credential assistance desk" />

      {message.text && (
        <div className={`admin-badge ${message.type === 'success' ? 'admin-badge-success' : 'admin-badge-danger'}`} style={{ width: '100%', padding: '12px', marginBottom: '20px', fontSize: '0.88rem' }}>
          {message.type === 'success' ? '✅' : '⚠️'} {message.text}
        </div>
      )}

      <AdminCard title="🔐 Administrative Password Reset" style={{ maxWidth: '550px', margin: '0 auto 30px' }}>
        <form onSubmit={handleReset}>
          <div className="admin-form-group">
            <label className="admin-label">Target Username / Roll No / Emp ID *</label>
            <input
              type="text"
              className="admin-input"
              placeholder="e.g. student or teacher"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
          </div>

          <button type="submit" className="admin-btn admin-btn-primary" style={{ marginTop: '10px' }}>
            🔑 Issue Password Reset Link
          </button>
        </form>
      </AdminCard>
    </AdminLayout>
  );
};

export default CredentialRecovery;
