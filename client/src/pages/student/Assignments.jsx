import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../../context/AuthContext';
import StudentLayout from '../../components/student/StudentLayout';
import StudentPageHeader from '../../components/StudentPageHeader';
import StudentCard from '../../components/student/StudentCard';
import api from '../../services/api';
import Loading from '../../components/Loading';

const Assignments = () => {
  const { user } = useContext(AuthContext);
  const [assignments, setAssignments] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedAssign, setSelectedAssign] = useState(null);
  const [submissionText, setSubmissionText] = useState('');
  const [solutionFile, setSolutionFile] = useState(null);
  const [message, setMessage] = useState({ type: '', text: '' });

  useEffect(() => {
    fetchAssignmentsAndSubmissions();
  }, [user]);

  const fetchAssignmentsAndSubmissions = async () => {
    try {
      const currentRoll = user?.rollNo || 'IT-101';
      const [assignRes, subRes] = await Promise.all([
        api.get('/assignments'),
        api.get('/submissions')
      ]);

      setAssignments(assignRes.data || []);
      setSubmissions((subRes.data || []).filter(s => s.rollNo === currentRoll));
      setLoading(false);
    } catch (err) {
      console.error('Error fetching assignments:', err);
      setLoading(false);
    }
  };

  const handleSolutionFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 10 * 1024 * 1024) {
        setMessage({ type: 'danger', text: 'Solution file size must be less than 10 MB.' });
        setSolutionFile(null);
        return;
      }
      setSolutionFile(file);
      setMessage({ type: '', text: '' });
    }
  };

  const handleSubmitAssignment = async (e) => {
    e.preventDefault();
    setMessage({ type: '', text: '' });

    if (!selectedAssign || (!submissionText.trim() && !solutionFile)) {
      setMessage({ type: 'danger', text: 'Please enter submission text or attach a solution file.' });
      return;
    }

    try {
      const data = new FormData();
      data.append('assignmentId', selectedAssign._id);
      data.append('rollNo', user?.rollNo || 'IT-101');
      data.append('studentName', user?.name || 'Student');
      data.append('submissionText', submissionText || 'Attached File Submission');

      if (solutionFile) {
        data.append('file', solutionFile);
      }

      await api.post('/submissions', data, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      setMessage({ type: 'success', text: `Assignment "${selectedAssign.title}" submitted to ${selectedAssign.createdBy}!` });
      setSubmissionText('');
      setSolutionFile(null);
      setSelectedAssign(null);
      fetchAssignmentsAndSubmissions();
    } catch (err) {
      setMessage({ type: 'danger', text: 'Failed to submit assignment.' });
    }
  };

  return (
    <StudentLayout>
      <StudentPageHeader
        icon="📂"
        title="Course Assignments"
        subtitle="Submit lab assignments & view teacher marks/feedback"
      />

      {message.text && (
        <div className={`student-badge ${message.type === 'success' ? 'student-badge-success' : 'student-badge-danger'}`} style={{ width: '100%', padding: '12px', marginBottom: '20px', fontSize: '0.88rem' }}>
          {message.type === 'success' ? '✅' : '⚠️'} {message.text}
        </div>
      )}

      {/* Submit Assignment Form Box */}
      {selectedAssign && (
        <StudentCard title={`✍️ Submit Solution: ${selectedAssign.title}`} style={{ borderTop: '4px solid #7e22ce' }}>
          <p style={{ color: '#475569', fontSize: '0.88rem', marginBottom: '15px' }}>
            Faculty Teacher: <strong>{selectedAssign.createdBy}</strong> | Subject: <strong>{selectedAssign.subject}</strong> | Due Date: <strong>{selectedAssign.dueDate}</strong>
          </p>

          <form onSubmit={handleSubmitAssignment}>
            <div className="student-form-group">
              <label className="student-label">Submission Text / Repository / Explanation</label>
              <textarea
                className="student-textarea"
                rows="3"
                placeholder="Paste code solution, GitHub repo URL, or assignment answers here..."
                value={submissionText}
                onChange={(e) => setSubmissionText(e.target.value)}
              />
            </div>

            <div className="student-form-group">
              <label className="student-label">Attach Solution File / PDF (Max 10 MB)</label>
              <input type="file" className="student-input" accept=".pdf,.doc,.docx,.png,.jpg" onChange={handleSolutionFileChange} />
              {solutionFile && (
                <small style={{ color: '#7e22ce', display: 'block', marginTop: '4px', fontWeight: 700 }}>
                  📎 Solution Attached: {solutionFile.name}
                </small>
              )}
            </div>

            <div style={{ display: 'flex', gap: '10px', marginTop: '15px' }}>
              <button type="submit" className="student-btn student-btn-primary">
                📤 Submit Solution to Teacher
              </button>
              <button type="button" className="student-btn student-btn-secondary" onClick={() => setSelectedAssign(null)}>
                Cancel
              </button>
            </div>
          </form>
        </StudentCard>
      )}

      {/* Active Assignments Table */}
      <StudentCard title={`📋 Active Assignments (${assignments.length})`}>
        {loading ? (
          <Loading message="Loading course assignments..." />
        ) : (
          <div className="student-table-responsive">
            <table className="student-table">
              <thead>
                <tr>
                  <th>Assignment Title</th>
                  <th>Subject</th>
                  <th>Teacher</th>
                  <th>Attachment</th>
                  <th>Due Date</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {assignments.length > 0 ? (
                  assignments.map((a) => (
                    <tr key={a._id}>
                      <td><strong>{a.title}</strong></td>
                      <td><span className="student-badge student-badge-purple">{a.subject}</span></td>
                      <td>{a.createdBy || 'Prof. Faculty'}</td>
                      <td>
                        {a.fileUrl ? (
                          <div style={{ display: 'flex', gap: '4px' }}>
                            <a href={`http://localhost:5000${a.fileUrl}`} target="_blank" rel="noopener noreferrer" className="student-btn student-btn-secondary student-btn-sm">
                              👁️ View PDF
                            </a>
                            <a href={`http://localhost:5000${a.fileUrl}?download=true`} className="student-btn student-btn-primary student-btn-sm">
                              💾 Download
                            </a>
                          </div>
                        ) : (
                          <span style={{ color: '#94a3b8', fontSize: '0.8rem' }}>No PDF</span>
                        )}
                      </td>
                      <td><strong>{a.dueDate}</strong></td>
                      <td>
                        <button
                          onClick={() => setSelectedAssign(a)}
                          className="student-btn student-btn-success student-btn-sm"
                        >
                          ✍️ Submit Solution
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="6" style={{ textAlign: 'center', padding: '30px' }}>
                      <div className="student-empty-box">
                        <span className="student-empty-icon">📂</span>
                        <p className="student-empty-text">No active assignments posted.</p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </StudentCard>

      {/* Submissions & Evaluation Table */}
      <StudentCard title={`📜 Evaluated Submissions (${submissions.length})`}>
        <div className="student-table-responsive">
          <table className="student-table">
            <thead>
              <tr>
                <th>Assignment</th>
                <th>Teacher</th>
                <th>Submission Date</th>
                <th>Solution Attachment</th>
                <th>Marks</th>
                <th>Status</th>
                <th>Teacher Feedback</th>
              </tr>
            </thead>
            <tbody>
              {submissions.length > 0 ? (
                submissions.map((s) => (
                  <tr key={s._id}>
                    <td><strong>{s.assignmentTitle}</strong></td>
                    <td>{s.teacherName}</td>
                    <td>{s.submittedAt}</td>
                    <td>
                      {s.fileUrl ? (
                        <a href={`http://localhost:5000${s.fileUrl}`} target="_blank" rel="noopener noreferrer" className="student-btn student-btn-secondary student-btn-sm">
                          📄 View PDF
                        </a>
                      ) : (
                        <span style={{ color: '#64748b', fontSize: '0.8rem' }}>Text Answer</span>
                      )}
                    </td>
                    <td><strong style={{ color: '#16a34a', fontSize: '1.05rem' }}>{s.marks || 'Pending'}</strong></td>
                    <td>
                      <span className={`student-badge ${s.status === 'Evaluated' ? 'student-badge-success' : 'student-badge-warning'}`}>
                        {s.status}
                      </span>
                    </td>
                    <td>{s.feedback || 'Under evaluation'}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7" style={{ textAlign: 'center', padding: '30px' }}>
                    <div className="student-empty-box">
                      <span className="student-empty-icon">📝</span>
                      <p className="student-empty-text">No assignment solutions submitted yet.</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </StudentCard>
    </StudentLayout>
  );
};

export default Assignments;
