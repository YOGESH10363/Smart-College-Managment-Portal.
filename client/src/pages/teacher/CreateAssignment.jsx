import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../../context/AuthContext';
import TeacherLayout from '../../components/teacher/TeacherLayout';
import TeacherPageHeader from '../../components/teacher/TeacherPageHeader';
import TeacherCard from '../../components/teacher/TeacherCard';
import api from '../../services/api';

const CreateAssignment = () => {
  const { user } = useContext(AuthContext);

  const [formData, setFormData] = useState({
    title: '',
    subject: user?.subject || 'Advanced Web Development',
    dueDate: '',
    description: ''
  });

  const [selectedFile, setSelectedFile] = useState(null);
  const [submissions, setSubmissions] = useState([]);
  const [evaluatingSub, setEvaluatingSub] = useState(null);
  const [evalMarks, setEvalMarks] = useState('');
  const [evalFeedback, setEvalFeedback] = useState('');

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  useEffect(() => {
    fetchSubmissions();
  }, []);

  const fetchSubmissions = async () => {
    try {
      const res = await api.get('/submissions');
      setSubmissions(res.data || []);
    } catch (err) {
      console.error('Error fetching submissions:', err);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 10 * 1024 * 1024) {
        setMessage({ type: 'danger', text: 'Attachment file size must be less than 10 MB.' });
        setSelectedFile(null);
        return;
      }
      setSelectedFile(file);
      setMessage({ type: '', text: '' });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage({ type: '', text: '' });

    if (!formData.title.trim() || !formData.dueDate || !formData.description.trim()) {
      setMessage({ type: 'danger', text: 'Title, Due Date, and Description are required' });
      return;
    }

    setLoading(true);
    try {
      const data = new FormData();
      data.append('title', formData.title);
      data.append('subject', formData.subject);
      data.append('dueDate', formData.dueDate);
      data.append('description', formData.description);
      data.append('createdBy', user?.name || 'Prof. Faculty');

      if (selectedFile) {
        data.append('file', selectedFile);
      }

      await api.post('/assignments', data, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      setMessage({ type: 'success', text: `Assignment "${formData.title}" created successfully with PDF attachment!` });
      setFormData({
        title: '',
        subject: user?.subject || 'Advanced Web Development',
        dueDate: '',
        description: ''
      });
      setSelectedFile(null);
      setLoading(false);
    } catch (err) {
      setMessage({ type: 'danger', text: err.response?.data?.message || 'Failed to create assignment.' });
      setLoading(false);
    }
  };

  const handleEvaluateSubmit = async (e) => {
    e.preventDefault();
    if (!evaluatingSub || !evalMarks) return;

    try {
      await api.put(`/submissions/${evaluatingSub._id}/evaluate`, {
        marks: Number(evalMarks),
        feedback: evalFeedback || 'Good effort.'
      });

      setMessage({ type: 'success', text: `Submission for ${evaluatingSub.studentName} evaluated successfully!` });
      setEvaluatingSub(null);
      setEvalMarks('');
      setEvalFeedback('');
      fetchSubmissions();
    } catch (err) {
      setMessage({ type: 'danger', text: 'Error evaluating submission.' });
    }
  };

  return (
    <TeacherLayout>
      <TeacherPageHeader
        icon="📝"
        title="Course Assignment Management"
        subtitle="Create assignments, manage PDF guidelines & evaluate student submissions"
      />

      {message.text && (
        <div className={`teacher-badge ${message.type === 'success' ? 'teacher-badge-success' : 'teacher-badge-danger'}`} style={{ width: '100%', padding: '12px', marginBottom: '20px', fontSize: '0.88rem' }}>
          {message.type === 'success' ? '✅' : '⚠️'} {message.text}
        </div>
      )}

      {/* Evaluation Box */}
      {evaluatingSub && (
        <TeacherCard title={`✏️ Evaluate Solution: ${evaluatingSub.studentName} (${evaluatingSub.rollNo})`} style={{ background: '#fefce8', borderColor: '#fde68a' }}>
          <p style={{ margin: '5px 0', color: '#78350f' }}><strong>Assignment:</strong> {evaluatingSub.assignmentTitle}</p>
          <div style={{ background: '#ffffff', padding: '12px', borderRadius: '10px', border: '1px solid #e2e8f0', margin: '10px 0', fontSize: '0.9rem' }}>
            <strong style={{ color: '#0f172a' }}>Student Submission Text:</strong>
            <p style={{ color: '#475569', margin: '4px 0 0' }}>{evaluatingSub.submissionText}</p>
            {evaluatingSub.fileUrl && (
              <div style={{ marginTop: '10px' }}>
                <a href={`http://localhost:5000${evaluatingSub.fileUrl}`} target="_blank" rel="noopener noreferrer" className="teacher-btn teacher-btn-secondary teacher-btn-sm">
                  📄 View Student PDF Solution
                </a>
              </div>
            )}
          </div>

          <form onSubmit={handleEvaluateSubmit} style={{ display: 'grid', gridTemplateColumns: '1fr 2fr auto', gap: '12px', alignItems: 'center', marginTop: '14px' }}>
            <input
              type="number"
              className="teacher-input"
              placeholder="Marks (out of 100)"
              value={evalMarks}
              onChange={(e) => setEvalMarks(e.target.value)}
              required
            />
            <input
              type="text"
              className="teacher-input"
              placeholder="Feedback remarks..."
              value={evalFeedback}
              onChange={(e) => setEvalFeedback(e.target.value)}
            />
            <div style={{ display: 'flex', gap: '8px' }}>
              <button type="submit" className="teacher-btn teacher-btn-primary">
                Save Grade
              </button>
              <button type="button" className="teacher-btn teacher-btn-secondary" onClick={() => setEvaluatingSub(null)}>
                Cancel
              </button>
            </div>
          </form>
        </TeacherCard>
      )}

      {/* Assignment Creation Form */}
      <TeacherCard title="✍️ Create New Assignment">
        <form onSubmit={handleSubmit}>
          <div className="teacher-form-group">
            <label className="teacher-label">Assignment Title *</label>
            <input
              type="text"
              name="title"
              className="teacher-input"
              placeholder="e.g. MERN Stack Mini Project Documentation"
              value={formData.title}
              onChange={handleChange}
              required
            />
          </div>

          <div className="teacher-grid-2">
            <div className="teacher-form-group">
              <label className="teacher-label">Subject *</label>
              <select name="subject" className="teacher-select" value={formData.subject} onChange={handleChange} required>
                <option value="Advanced Web Development">Advanced Web Development</option>
                <option value="Software Engineering">Software Engineering</option>
                <option value="Database Systems">Database Systems</option>
                <option value="Computer Networks">Computer Networks</option>
              </select>
            </div>
            <div className="teacher-form-group">
              <label className="teacher-label">Submission Due Date *</label>
              <input type="date" className="teacher-input" name="dueDate" value={formData.dueDate} onChange={handleChange} required />
            </div>
          </div>

          <div className="teacher-form-group">
            <label className="teacher-label">Attach Assignment Document / PDF (Optional, Max 10 MB)</label>
            <input type="file" className="teacher-input" accept=".pdf,.doc,.docx,.ppt,.pptx" onChange={handleFileChange} />
            {selectedFile && (
              <small style={{ color: '#059669', display: 'block', marginTop: '4px', fontWeight: 700 }}>
                📎 Attached File: {selectedFile.name}
              </small>
            )}
          </div>

          <div className="teacher-form-group">
            <label className="teacher-label">Assignment Instructions & Description *</label>
            <textarea
              name="description"
              className="teacher-textarea"
              rows="3"
              placeholder="Write problem statement and submission guidelines..."
              value={formData.description}
              onChange={handleChange}
              required
            />
          </div>

          <button type="submit" disabled={loading} className="teacher-btn teacher-btn-primary" style={{ marginTop: '10px' }}>
            {loading ? 'Publishing Assignment...' : '🚀 Create & Publish Assignment'}
          </button>
        </form>
      </TeacherCard>

      {/* Student Submissions Queue */}
      <TeacherCard title={`📥 Student Submissions Queue (${submissions.length})`}>
        <div className="teacher-table-responsive">
          <table className="teacher-table">
            <thead>
              <tr>
                <th>Roll No</th>
                <th>Student Name</th>
                <th>Assignment Title</th>
                <th>Attachment</th>
                <th>Marks</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {submissions.length > 0 ? (
                submissions.map((s) => (
                  <tr key={s._id}>
                    <td><strong>{s.rollNo}</strong></td>
                    <td>{s.studentName}</td>
                    <td>{s.assignmentTitle}</td>
                    <td>
                      {s.fileUrl ? (
                        <a href={`http://localhost:5000${s.fileUrl}`} target="_blank" rel="noopener noreferrer" className="teacher-btn teacher-btn-secondary teacher-btn-sm">
                          📄 View Student PDF
                        </a>
                      ) : (
                        <span style={{ color: '#94a3b8', fontSize: '0.8rem' }}>Text Only</span>
                      )}
                    </td>
                    <td><strong style={{ color: '#16a34a', fontSize: '1.05rem' }}>{s.marks || 'Pending'}</strong></td>
                    <td>
                      <span className={`teacher-badge ${s.status === 'Evaluated' ? 'teacher-badge-success' : 'teacher-badge-warning'}`}>
                        {s.status}
                      </span>
                    </td>
                    <td>
                      <button
                        onClick={() => { setEvaluatingSub(s); setEvalMarks(s.marks || ''); setEvalFeedback(s.feedback || ''); }}
                        className="teacher-btn teacher-btn-success teacher-btn-sm"
                      >
                        ✏️ Evaluate Marks
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7" style={{ textAlign: 'center', padding: '30px' }}>
                    <div className="teacher-empty-box">
                      <span className="teacher-empty-icon">📝</span>
                      <p className="teacher-empty-text">No student submissions submitted yet.</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </TeacherCard>
    </TeacherLayout>
  );
};

export default CreateAssignment;
