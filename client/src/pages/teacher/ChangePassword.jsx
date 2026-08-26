import React, { useState } from 'react';
import TeacherLayout from '../../components/teacher/TeacherLayout';
import TeacherPageHeader from '../../components/teacher/TeacherPageHeader';
import TeacherCard from '../../components/teacher/TeacherCard';

const ChangePassword = () => {
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [msg, setMsg] = useState({ type: '', text: '' });

  const handleSubmit = (e) => {
    e.preventDefault();
    setMsg({ type: '', text: '' });

    if (!oldPassword || !newPassword || !confirmPassword) {
      setMsg({ type: 'danger', text: 'All password fields are required.' });
      return;
    }

    if (newPassword !== confirmPassword) {
      setMsg({ type: 'danger', text: 'New password and confirm password do not match.' });
      return;
    }

    setMsg({ type: 'success', text: 'Password updated successfully!' });
    setOldPassword('');
    setNewPassword('');
    setConfirmPassword('');
  };

  return (
    <TeacherLayout>
      <TeacherPageHeader
        icon="🔐"
        title="Account Security & Password"
        subtitle="Update your faculty account authentication password"
      />

      {msg.text && (
        <div className={`teacher-badge ${msg.type === 'success' ? 'teacher-badge-success' : 'teacher-badge-danger'}`} style={{ width: '100%', padding: '12px', marginBottom: '20px', fontSize: '0.88rem' }}>
          {msg.type === 'success' ? '✅' : '⚠️'} {msg.text}
        </div>
      )}

      <TeacherCard title="🔐 Change Password" style={{ maxWidth: '550px', margin: '0 auto 30px' }}>
        <form onSubmit={handleSubmit}>
          <div className="teacher-form-group">
            <label className="teacher-label">Current Password *</label>
            <input
              type="password"
              className="teacher-input"
              placeholder="Enter current password"
              value={oldPassword}
              onChange={(e) => setOldPassword(e.target.value)}
              required
            />
          </div>

          <div className="teacher-form-group">
            <label className="teacher-label">New Password *</label>
            <input
              type="password"
              className="teacher-input"
              placeholder="Enter new password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              required
            />
          </div>

          <div className="teacher-form-group">
            <label className="teacher-label">Confirm New Password *</label>
            <input
              type="password"
              className="teacher-input"
              placeholder="Re-enter new password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
            />
          </div>

          <button type="submit" className="teacher-btn teacher-btn-primary" style={{ marginTop: '10px' }}>
            🔒 Update Password
          </button>
        </form>
      </TeacherCard>
    </TeacherLayout>
  );
};

export default ChangePassword;
