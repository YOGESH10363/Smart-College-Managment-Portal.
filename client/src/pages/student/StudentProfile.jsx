import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../../context/AuthContext';
import StudentLayout from '../../components/student/StudentLayout';
import StudentPageHeader from '../../components/StudentPageHeader';
import StudentCard from '../../components/student/StudentCard';
import api from '../../services/api';
import Loading from '../../components/Loading';

const StudentProfile = () => {
  const { user } = useContext(AuthContext);

  const [profile, setProfile] = useState({
    rollNo: user?.rollNo || 'IT-101',
    name: user?.name || 'Student',
    course: user?.course || 'BSc IT',
    semester: user?.semester || 'Semester V',
    department: user?.department || 'Information Technology',
    email: user?.email || '',
    phone: '',
    address: ''
  });

  const [loading, setLoading] = useState(true);
  const [requests, setRequests] = useState([]);
  const [changeField, setChangeField] = useState('course');
  const [newValue, setNewValue] = useState('');
  const [reason, setReason] = useState('');
  const [message, setMessage] = useState({ type: '', text: '' });

  useEffect(() => {
    fetchProfileData();
  }, [user]);

  const fetchProfileData = async () => {
    try {
      const usernameParam = user?.username || '';
      const userIdParam = user?._id || '';
      const rollNoParam = user?.rollNo || '';

      const res = await api.get(`/students/me?username=${usernameParam}&userId=${userIdParam}&rollNo=${rollNoParam}`);
      if (res.data) {
        setProfile(res.data);
      }

      const reqRes = await api.get('/profile/requests');
      const currentRoll = res.data?.rollNo || user?.rollNo || 'IT-101';
      setRequests((reqRes.data || []).filter(r => r.rollNo === currentRoll));
      setLoading(false);
    } catch (err) {
      console.error('Error fetching student profile:', err);
      setLoading(false);
    }
  };

  const handleRequestChange = async (e) => {
    e.preventDefault();
    setMessage({ type: '', text: '' });

    if (!newValue.trim() || !reason.trim()) {
      setMessage({ type: 'danger', text: 'New Value and Reason are required.' });
      return;
    }

    try {
      const payload = {
        rollNo: profile.rollNo,
        studentName: profile.name,
        fieldName: changeField,
        oldValue: profile[changeField] || 'N/A',
        newValue,
        reason
      };
      await api.post('/profile/request-change', payload);
      setMessage({ type: 'success', text: `Profile Change Request for "${changeField}" submitted to Admin for approval!` });
      setNewValue('');
      setReason('');
      fetchProfileData();
    } catch (err) {
      setMessage({ type: 'danger', text: 'Error submitting profile change request.' });
    }
  };

  return (
    <StudentLayout>
      <StudentPageHeader
        icon="🧑‍🎓"
        title="Academic Profile"
        subtitle="View profile & submit controlled record change requests"
      />

      {message.text && (
        <div className={`student-badge ${message.type === 'success' ? 'student-badge-success' : 'student-badge-danger'}`} style={{ width: '100%', padding: '12px', marginBottom: '20px', fontSize: '0.88rem' }}>
          {message.type === 'success' ? '✅' : '⚠️'} {message.text}
        </div>
      )}

      {loading ? (
        <Loading message="Loading student profile from MongoDB..." />
      ) : (
        <>
          <div className="student-grid-2">
            {/* Read-Only Academic Information */}
            <StudentCard title="🔒 Official Academic Records">
              <div style={{ fontSize: '0.92rem', lineHeight: '1.8', color: '#334155' }}>
                <p><strong>Full Name:</strong> {profile.name}</p>
                <p><strong>Student ID:</strong> <span className="student-badge student-badge-purple">{profile.studentId || 'N/A'}</span></p>
                <p><strong>Roll Number:</strong> <span className="student-badge student-badge-info">{profile.rollNo}</span></p>
                <p><strong>Course Program:</strong> {profile.course}</p>
                <p><strong>Semester:</strong> {profile.semester}</p>
                <p><strong>Department:</strong> {profile.department}</p>
                <small style={{ color: '#64748b', marginTop: '12px', display: 'block', fontSize: '0.78rem' }}>
                  ℹ️ Controlled academic fields require formal administrative approval to change.
                </small>
              </div>
            </StudentCard>

            {/* Editable Contact Information */}
            <StudentCard title="📱 Contact Details">
              <div>
                <div className="student-form-group">
                  <label className="student-label">Email Address</label>
                  <input type="email" className="student-input" value={profile.email || ''} onChange={(e) => setProfile({ ...profile, email: e.target.value })} />
                </div>
                <div className="student-form-group">
                  <label className="student-label">Phone Number</label>
                  <input type="text" className="student-input" value={profile.phone || ''} onChange={(e) => setProfile({ ...profile, phone: e.target.value })} />
                </div>
                <div className="student-form-group">
                  <label className="student-label">Residential Address</label>
                  <input type="text" className="student-input" value={profile.address || ''} onChange={(e) => setProfile({ ...profile, address: e.target.value })} />
                </div>
                <button className="student-btn student-btn-success" style={{ marginTop: '6px' }}>
                  💾 Save Personal Info
                </button>
              </div>
            </StudentCard>
          </div>

          {/* Profile Change Request Form */}
          <StudentCard title="✍️ Academic Record Change Request">
            <form onSubmit={handleRequestChange}>
              <div className="student-grid-2">
                <div className="student-form-group">
                  <label className="student-label">Controlled Academic Field *</label>
                  <select className="student-select" value={changeField} onChange={(e) => setChangeField(e.target.value)} required>
                    <option value="course">Course Program</option>
                    <option value="semester">Semester</option>
                    <option value="name">Name Correction</option>
                    <option value="department">Department</option>
                  </select>
                </div>
                <div className="student-form-group">
                  <label className="student-label">Requested New Value *</label>
                  <input type="text" className="student-input" placeholder="e.g. BSc Computer Science" value={newValue} onChange={(e) => setNewValue(e.target.value)} required />
                </div>
              </div>

              <div className="student-form-group">
                <label className="student-label">Reason for Change Request *</label>
                <textarea rows="2" className="student-textarea" placeholder="Provide justification for admin review..." value={reason} onChange={(e) => setReason(e.target.value)} required />
              </div>

              <button type="submit" className="student-btn student-btn-primary" style={{ marginTop: '8px' }}>
                🚀 Submit Change Request to Admin
              </button>
            </form>
          </StudentCard>

          {/* Change Request History Table */}
          <StudentCard title={`📜 Change Request History (${requests.length})`}>
            <div className="student-table-responsive">
              <table className="student-table">
                <thead>
                  <tr>
                    <th>Field Name</th>
                    <th>Old Value</th>
                    <th>Requested New Value</th>
                    <th>Reason</th>
                    <th>Approval Status</th>
                  </tr>
                </thead>
                <tbody>
                  {requests.length > 0 ? (
                    requests.map((r) => (
                      <tr key={r._id}>
                        <td><strong>{r.fieldName}</strong></td>
                        <td>{r.oldValue}</td>
                        <td><strong>{r.newValue}</strong></td>
                        <td>{r.reason}</td>
                        <td>
                          <span className={`student-badge ${
                            r.status === 'Approved' ? 'student-badge-success' :
                            r.status === 'Rejected' ? 'student-badge-danger' : 'student-badge-warning'
                          }`}>
                            {r.status}
                          </span>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="5" style={{ textAlign: 'center', padding: '30px' }}>
                        <div className="student-empty-box">
                          <span className="student-empty-icon">🧑‍🎓</span>
                          <p className="student-empty-text">No record change requests submitted yet.</p>
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </StudentCard>
        </>
      )}
    </StudentLayout>
  );
};

export default StudentProfile;
