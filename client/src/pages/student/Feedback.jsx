import React, { useState, useContext } from 'react';
import { AuthContext } from '../../context/AuthContext';
import StudentLayout from '../../components/student/StudentLayout';
import StudentPageHeader from '../../components/StudentPageHeader';
import StudentCard from '../../components/student/StudentCard';
import api from '../../services/api';

const Feedback = () => {
  const { user } = useContext(AuthContext);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSuccessMsg('');
    setErrorMsg('');

    if (!message.trim()) {
      setErrorMsg('Please enter feedback message before submitting.');
      return;
    }

    setLoading(true);
    try {
      await api.post('/feedback', {
        studentId: user?.rollNo || 'IT-101',
        studentName: user?.name || 'Student',
        message
      });
      setSuccessMsg('Thank you! Your feedback has been sent to college administration.');
      setMessage('');
      setLoading(false);
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Failed to submit feedback. Try again.');
      setLoading(false);
    }
  };

  const isStudent = user?.role === 'student';

  const content = (
    <>
      <StudentPageHeader
        icon="💬"
        title="College Feedback"
        subtitle="Share suggestions, grievances, or practical feedback with department faculty"
        hideBackBtn={!isStudent}
      />

      <StudentCard style={{ maxWidth: '650px', margin: '0 auto 30px' }} title="📩 Send Feedback">
        {successMsg && (
          <div className="student-badge student-badge-success" style={{ width: '100%', padding: '12px', marginBottom: '18px', fontSize: '0.88rem' }}>
            ✅ {successMsg}
          </div>
        )}
        {errorMsg && (
          <div className="student-badge student-badge-danger" style={{ width: '100%', padding: '12px', marginBottom: '18px', fontSize: '0.88rem' }}>
            ⚠️ {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="student-form-group">
            <label className="student-label">Student Name</label>
            <input type="text" className="student-input" value={user?.name || 'Student'} disabled />
          </div>

          <div className="student-form-group">
            <label className="student-label">Feedback / Suggestion Message *</label>
            <textarea
              className="student-textarea"
              rows="5"
              placeholder="Write your feedback here..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              required
            />
          </div>

          <button type="submit" disabled={loading} className="student-btn student-btn-primary" style={{ marginTop: '10px' }}>
            {loading ? 'Submitting...' : '🚀 Submit Feedback'}
          </button>
        </form>
      </StudentCard>
    </>
  );

  if (isStudent) {
    return <StudentLayout>{content}</StudentLayout>;
  }

  return <div className="page-container">{content}</div>;
};

export default Feedback;
