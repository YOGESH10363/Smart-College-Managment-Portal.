import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../../context/AuthContext';
import TeacherLayout from '../../components/teacher/TeacherLayout';
import TeacherPageHeader from '../../components/teacher/TeacherPageHeader';
import TeacherCard from '../../components/teacher/TeacherCard';
import api, { getFileUrl } from '../../services/api';
import Loading from '../../components/Loading';

const PostNotice = () => {
  const { user } = useContext(AuthContext);

  const [notices, setNotices] = useState([]);
  const [fetchingNotices, setFetchingNotices] = useState(true);

  const [formData, setFormData] = useState({
    title: '',
    content: '',
    targetAudience: 'All Students',
    priority: 'Normal',
    postedBy: user?.name || 'Dept. Faculty'
  });

  const [selectedFile, setSelectedFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  useEffect(() => {
    fetchTeacherNotices();
  }, []);

  const fetchTeacherNotices = async () => {
    try {
      setFetchingNotices(true);
      const res = await api.get('/notices?role=teacher');
      setNotices(res.data || []);
      setFetchingNotices(false);
    } catch (err) {
      console.error('Error fetching teacher notices:', err);
      setFetchingNotices(false);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 10 * 1024 * 1024) {
        setMessage({ type: 'danger', text: 'Notice attachment size must be less than 10 MB.' });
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

    if (!formData.title.trim() || !formData.content.trim()) {
      setMessage({ type: 'danger', text: 'Title and Content are required' });
      return;
    }

    setLoading(true);
    try {
      const data = new FormData();
      data.append('title', formData.title);
      data.append('content', formData.content);
      data.append('targetAudience', JSON.stringify([formData.targetAudience]));
      data.append('priority', formData.priority);
      data.append('postedBy', user?.name || 'Dept. Faculty');

      if (selectedFile) {
        data.append('file', selectedFile);
      }

      await api.post('/notices', data, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      setMessage({ type: 'success', text: `Notice "${formData.title}" posted successfully!` });
      setFormData({
        title: '',
        content: '',
        targetAudience: 'All Students',
        priority: 'Normal',
        postedBy: user?.name || 'Dept. Faculty'
      });
      setSelectedFile(null);
      setLoading(false);
      fetchTeacherNotices();
    } catch (err) {
      setMessage({ type: 'danger', text: err.response?.data?.message || 'Failed to post notice.' });
      setLoading(false);
    }
  };

  return (
    <TeacherLayout>
      <TeacherPageHeader
        icon="📢"
        title="Faculty & Department Notices"
        subtitle="View faculty announcements & broadcast circulars to students"
      />

      {message.text && (
        <div className={`teacher-badge ${message.type === 'success' ? 'teacher-badge-success' : 'teacher-badge-danger'}`} style={{ width: '100%', padding: '12px', marginBottom: '20px', fontSize: '0.88rem' }}>
          {message.type === 'success' ? '✅' : '⚠️'} {message.text}
        </div>
      )}

      {/* Post Notice Form */}
      <TeacherCard title="✍️ Broadcast New Announcement" style={{ maxWidth: '750px', margin: '0 auto 30px' }}>
        <form onSubmit={handleSubmit}>
          <div className="teacher-form-group">
            <label className="teacher-label">Notice Heading / Title *</label>
            <input
              type="text"
              name="title"
              className="teacher-input"
              placeholder="e.g. Practical Exam Lab Book Submission Schedule"
              value={formData.title}
              onChange={handleChange}
              required
            />
          </div>

          <div className="teacher-grid-2">
            <div className="teacher-form-group">
              <label className="teacher-label">Target Audience *</label>
              <select name="targetAudience" className="teacher-select" value={formData.targetAudience} onChange={handleChange} required>
                <option value="All Students">All Students</option>
                <option value="Students">Students Only</option>
                <option value="Information Technology & Computer Science">IT & CS Department</option>
              </select>
            </div>
            <div className="teacher-form-group">
              <label className="teacher-label">Priority Level</label>
              <select name="priority" className="teacher-select" value={formData.priority} onChange={handleChange}>
                <option value="Normal">Normal Priority</option>
                <option value="Important">Important</option>
                <option value="Urgent">Urgent Circular</option>
              </select>
            </div>
          </div>

          <div className="teacher-form-group">
            <label className="teacher-label">Attach Notice PDF / Document (Max 10 MB)</label>
            <input type="file" className="teacher-input" accept=".pdf,.doc,.docx,.jpg,.png" onChange={handleFileChange} />
            {selectedFile && (
              <small style={{ color: '#059669', display: 'block', marginTop: '4px', fontWeight: 700 }}>
                📎 Attached: {selectedFile.name}
              </small>
            )}
          </div>

          <div className="teacher-form-group">
            <label className="teacher-label">Notice Content / Details *</label>
            <textarea
              name="content"
              className="teacher-textarea"
              rows="3"
              placeholder="Write notice details for students..."
              value={formData.content}
              onChange={handleChange}
              required
            />
          </div>

          <button type="submit" disabled={loading} className="teacher-btn teacher-btn-primary" style={{ marginTop: '10px' }}>
            {loading ? 'Broadcasting...' : '📢 Broadcast Notice & PDF'}
          </button>
        </form>
      </TeacherCard>

      {/* Received Notices for Teachers */}
      <TeacherCard title={`📜 Received Notices for Faculty (${notices.length})`}>
        {fetchingNotices ? (
          <Loading message="Loading faculty notices..." />
        ) : notices.length > 0 ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {notices.map((n) => (
              <div key={n._id} style={{ padding: '16px', background: '#f8fafc', borderRadius: '12px', borderLeft: `5px solid ${n.priority === 'Urgent' ? '#dc2626' : n.priority === 'Important' ? '#d97706' : '#2563eb'}` }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px' }}>
                  <h4 style={{ margin: 0, color: '#1e293b', fontSize: '1.05rem', fontWeight: 800 }}>{n.title}</h4>
                  <span className="teacher-badge teacher-badge-info">{n.category || 'General'}</span>
                </div>
                <p style={{ margin: '8px 0', color: '#475569', fontSize: '0.88rem', lineHeight: 1.5 }}>{n.content}</p>
                {n.fileUrl && (
                  <a href={getFileUrl(n.fileUrl)} target="_blank" rel="noopener noreferrer" className="teacher-btn teacher-btn-secondary teacher-btn-sm" style={{ display: 'inline-block', marginTop: '6px' }}>
                    📎 View Notice PDF
                  </a>
                )}
                <small style={{ color: '#64748b', display: 'block', marginTop: '8px' }}>
                  Audience: <strong>{Array.isArray(n.targetAudience) ? n.targetAudience.join(', ') : n.targetAudience}</strong> | Posted by: {n.postedBy || 'Admin'}
                </small>
              </div>
            ))}
          </div>
        ) : (
          <p style={{ textAlign: 'center', color: '#64748b', padding: '20px' }}>No notices received for faculty yet.</p>
        )}
      </TeacherCard>
    </TeacherLayout>
  );
};

export default PostNotice;
