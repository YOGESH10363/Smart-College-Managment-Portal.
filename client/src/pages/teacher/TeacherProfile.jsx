import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../../context/AuthContext';
import TeacherLayout from '../../components/teacher/TeacherLayout';
import TeacherPageHeader from '../../components/teacher/TeacherPageHeader';
import TeacherCard from '../../components/teacher/TeacherCard';
import api from '../../services/api';
import Loading from '../../components/Loading';

const TeacherProfile = () => {
  const { user } = useContext(AuthContext);

  const [profile, setProfile] = useState({
    name: user?.name || 'Prof. Faculty',
    employeeId: user?.employeeId || 'EMP-201',
    department: user?.department || 'Information Technology',
    designation: user?.designation || 'Assistant Professor',
    subject: user?.subject || 'Advanced Web Development',
    email: user?.email || '',
    phone: '',
    qualification: 'M.Sc. IT / Ph.D.',
    experience: '5 Years',
    joiningDate: '2021-06-15'
  });

  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState({ type: '', text: '' });

  useEffect(() => {
    fetchProfile();
  }, [user]);

  const fetchProfile = async () => {
    try {
      const empParam = user?.employeeId || '';
      const usernameParam = user?.username || 'teacher';
      const userIdParam = user?._id || '';

      const res = await api.get(`/teachers/me?username=${usernameParam}&employeeId=${empParam}&userId=${userIdParam}`);
      if (res.data) {
        setProfile(res.data);
      }
      setLoading(false);
    } catch (err) {
      console.error('Error fetching teacher profile:', err);
      setLoading(false);
    }
  };

  const handleUpdateContact = async (e) => {
    e.preventDefault();
    setMessage({ type: '', text: '' });

    try {
      if (profile._id) {
        await api.put(`/teachers/${profile._id}`, {
          email: profile.email,
          phone: profile.phone
        });
        setMessage({ type: 'success', text: 'Faculty contact details updated in MongoDB!' });
      }
    } catch (err) {
      setMessage({ type: 'danger', text: 'Failed to update contact info.' });
    }
  };

  return (
    <TeacherLayout>
      <TeacherPageHeader
        icon="👤"
        title="Faculty Professional Profile"
        subtitle="View employee credentials, department assignment & contact details"
      />

      {message.text && (
        <div className={`teacher-badge ${message.type === 'success' ? 'teacher-badge-success' : 'teacher-badge-danger'}`} style={{ width: '100%', padding: '12px', marginBottom: '20px', fontSize: '0.88rem' }}>
          {message.type === 'success' ? '✅' : '⚠️'} {message.text}
        </div>
      )}

      {loading ? (
        <Loading message="Loading faculty profile from MongoDB..." />
      ) : (
        <div className="teacher-grid-2">
          {/* Professional Credentials Card */}
          <TeacherCard title="🔒 Official Employee Credentials">
            <div style={{ fontSize: '0.92rem', lineHeight: '1.8', color: '#334155' }}>
              <p><strong>Full Name:</strong> {profile.name}</p>
              <p><strong>Employee ID:</strong> <span className="teacher-badge teacher-badge-purple">{profile.employeeId}</span></p>
              <p><strong>Department:</strong> {profile.department}</p>
              <p><strong>Designation:</strong> <span className="teacher-badge teacher-badge-info">{profile.designation}</span></p>
              <p><strong>Primary Subject:</strong> {profile.subject}</p>
              <p><strong>Highest Qualification:</strong> {profile.qualification}</p>
              <p><strong>Teaching Experience:</strong> {profile.experience || '5 Years'}</p>
              <p><strong>Date of Joining:</strong> {profile.joiningDate || '2021-06-15'}</p>
            </div>
          </TeacherCard>

          {/* Editable Contact Info */}
          <TeacherCard title="📱 Contact Details">
            <form onSubmit={handleUpdateContact}>
              <div className="teacher-form-group">
                <label className="teacher-label">Official Email Address</label>
                <input type="email" className="teacher-input" value={profile.email || ''} onChange={(e) => setProfile({ ...profile, email: e.target.value })} required />
              </div>
              <div className="teacher-form-group">
                <label className="teacher-label">Mobile Phone Number</label>
                <input type="text" className="teacher-input" value={profile.phone || ''} onChange={(e) => setProfile({ ...profile, phone: e.target.value })} placeholder="e.g. 9123456780" />
              </div>

              <button type="submit" className="teacher-btn teacher-btn-success" style={{ marginTop: '10px' }}>
                💾 Save Contact Details
              </button>
            </form>
          </TeacherCard>
        </div>
      )}
    </TeacherLayout>
  );
};

export default TeacherProfile;
