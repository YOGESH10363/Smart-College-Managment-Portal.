import React, { useState, useContext } from 'react';
import { AuthContext } from '../../context/AuthContext';
import StudentLayout from '../../components/student/StudentLayout';
import StudentPageHeader from '../../components/StudentPageHeader';
import StudentCard from '../../components/student/StudentCard';

const Profile = () => {
  const { user } = useContext(AuthContext);

  const [profileData, setProfileData] = useState({
    name: user?.name || 'Student',
    rollNo: user?.rollNo || 'IT-101',
    course: user?.course || 'BSc IT',
    semester: user?.semester || 'Semester V',
    email: user?.email || 'student@example.com',
    phone: '9876543210',
    department: user?.department || 'Information Technology'
  });

  const [isEditing, setIsEditing] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  const handleChange = (e) => {
    setProfileData({ ...profileData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setSuccessMsg('Profile updated successfully!');
    setIsEditing(false);
    setTimeout(() => setSuccessMsg(''), 3000);
  };

  return (
    <StudentLayout>
      <StudentPageHeader
        icon="🧑‍🎓"
        title="Student Profile"
        subtitle="Manage personal contact information & view academic credentials"
      />

      <StudentCard style={{ maxWidth: '650px', margin: '0 auto 30px' }} title="🧑‍🎓 Student Identity">
        {successMsg && (
          <div className="student-badge student-badge-success" style={{ width: '100%', padding: '12px', marginBottom: '18px', fontSize: '0.88rem' }}>
            ✅ {successMsg}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="student-form-group">
            <label className="student-label">Full Name</label>
            <input
              type="text"
              className="student-input"
              name="name"
              value={profileData.name}
              onChange={handleChange}
              disabled={!isEditing}
            />
          </div>

          <div className="student-grid-2">
            <div className="student-form-group">
              <label className="student-label">Roll Number</label>
              <input type="text" className="student-input" value={profileData.rollNo} disabled />
            </div>
            <div className="student-form-group">
              <label className="student-label">Course</label>
              <input type="text" className="student-input" value={profileData.course} disabled />
            </div>
          </div>

          <div className="student-grid-2">
            <div className="student-form-group">
              <label className="student-label">Semester</label>
              <input type="text" className="student-input" value={profileData.semester} disabled />
            </div>
            <div className="student-form-group">
              <label className="student-label">Department</label>
              <input type="text" className="student-input" value={profileData.department} disabled />
            </div>
          </div>

          <div className="student-form-group">
            <label className="student-label">Email Address</label>
            <input
              type="email"
              className="student-input"
              name="email"
              value={profileData.email}
              onChange={handleChange}
              disabled={!isEditing}
            />
          </div>

          <div className="student-form-group">
            <label className="student-label">Phone Number</label>
            <input
              type="text"
              className="student-input"
              name="phone"
              value={profileData.phone}
              onChange={handleChange}
              disabled={!isEditing}
            />
          </div>

          {isEditing ? (
            <div style={{ display: 'flex', gap: '10px', marginTop: '15px' }}>
              <button type="submit" className="student-btn student-btn-success">Save Changes</button>
              <button type="button" className="student-btn student-btn-secondary" onClick={() => setIsEditing(false)}>Cancel</button>
            </div>
          ) : (
            <button type="button" onClick={() => setIsEditing(true)} className="student-btn student-btn-primary" style={{ marginTop: '10px' }}>
              ✏️ Edit Profile
            </button>
          )}
        </form>
      </StudentCard>
    </StudentLayout>
  );
};

export default Profile;
