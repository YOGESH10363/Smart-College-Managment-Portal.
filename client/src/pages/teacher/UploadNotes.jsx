import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../../context/AuthContext';
import TeacherLayout from '../../components/teacher/TeacherLayout';
import TeacherPageHeader from '../../components/teacher/TeacherPageHeader';
import TeacherCard from '../../components/teacher/TeacherCard';
import api from '../../services/api';

const UploadNotes = () => {
  const { user } = useContext(AuthContext);

  const [formData, setFormData] = useState({
    title: '',
    subject: user?.subject || 'Advanced Web Development',
    description: '',
    uploadedBy: user?.name || 'Prof. Faculty'
  });

  const [selectedFile, setSelectedFile] = useState(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  useEffect(() => {
    fetchNotes();
  }, []);

  const fetchNotes = async () => {
    try {
      const res = await api.get('/notes');
      setNotes(res.data || []);
    } catch (err) {
      console.error('Error fetching notes:', err);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 10 * 1024 * 1024) {
        setMessage({ type: 'danger', text: 'File size must be less than 10 MB.' });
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

    if (!formData.title.trim() || !formData.description.trim()) {
      setMessage({ type: 'danger', text: 'Title and Description are required' });
      return;
    }

    setLoading(true);
    setUploadProgress(10);

    try {
      const data = new FormData();
      data.append('title', formData.title);
      data.append('subject', formData.subject);
      data.append('description', formData.description);
      data.append('uploadedBy', user?.name || 'Prof. Faculty');

      if (selectedFile) {
        data.append('file', selectedFile);
      }

      await api.post('/notes', data, {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress: (progressEvent) => {
          const percent = Math.round((progressEvent.loaded * 100) / progressEvent.total);
          setUploadProgress(percent);
        }
      });

      setMessage({ type: 'success', text: `Notes "${formData.title}" uploaded to server successfully!` });
      setFormData({
        title: '',
        subject: user?.subject || 'Advanced Web Development',
        description: '',
        uploadedBy: user?.name || 'Prof. Faculty'
      });
      setSelectedFile(null);
      setUploadProgress(0);
      setLoading(false);
      fetchNotes();
    } catch (err) {
      setMessage({ type: 'danger', text: err.response?.data?.message || 'Failed to upload notes.' });
      setLoading(false);
      setUploadProgress(0);
    }
  };

  const handleDeleteNote = async (id, title) => {
    if (!window.confirm(`Are you sure you want to delete note "${title}"?`)) return;

    try {
      await api.delete(`/notes/${id}`);
      setMessage({ type: 'success', text: `Note "${title}" deleted.` });
      fetchNotes();
    } catch (err) {
      setMessage({ type: 'danger', text: 'Failed to delete note.' });
    }
  };

  return (
    <TeacherLayout>
      <TeacherPageHeader
        icon="📂"
        title="Upload Notes & Study Material"
        subtitle="Share lecture notes, PDFs & study materials with students"
      />

      {message.text && (
        <div className={`teacher-badge ${message.type === 'success' ? 'teacher-badge-success' : 'teacher-badge-danger'}`} style={{ width: '100%', padding: '12px', marginBottom: '20px', fontSize: '0.88rem' }}>
          {message.type === 'success' ? '✅' : '⚠️'} {message.text}
        </div>
      )}

      {/* Upload Form */}
      <TeacherCard title="✍️ Upload New Study Material / PDF">
        <form onSubmit={handleSubmit}>
          <div className="teacher-form-group">
            <label className="teacher-label">Note / PDF Title *</label>
            <input
              type="text"
              name="title"
              className="teacher-input"
              placeholder="e.g. Unit 3 - React Hooks & Express Router"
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
              <label className="teacher-label">Faculty Author</label>
              <input type="text" className="teacher-input" name="uploadedBy" value={formData.uploadedBy} disabled />
            </div>
          </div>

          <div className="teacher-form-group">
            <label className="teacher-label">Attach PDF / Study Document (Max 10 MB)</label>
            <input type="file" className="teacher-input" accept=".pdf,.doc,.docx,.ppt,.pptx" onChange={handleFileChange} />
            {selectedFile && (
              <small style={{ color: '#059669', display: 'block', marginTop: '4px', fontWeight: 700 }}>
                📎 Selected File: {selectedFile.name} ({(selectedFile.size / 1024 / 1024).toFixed(2)} MB)
              </small>
            )}
          </div>

          <div className="teacher-form-group">
            <label className="teacher-label">Description / Topics Covered *</label>
            <textarea
              name="description"
              className="teacher-textarea"
              rows="3"
              placeholder="Provide brief topic overview..."
              value={formData.description}
              onChange={handleChange}
              required
            />
          </div>

          {loading && uploadProgress > 0 && (
            <div style={{ background: '#ecfdf5', padding: '12px', borderRadius: '10px', marginBottom: '15px', border: '1px solid #a7f3d0' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px', fontSize: '0.85rem', color: '#047857', fontWeight: 700 }}>
                <span>Uploading Document...</span>
                <span>{uploadProgress}%</span>
              </div>
              <div style={{ height: '8px', background: '#cbd5e1', borderRadius: '4px', overflow: 'hidden' }}>
                <div style={{ width: `${uploadProgress}%`, background: '#10b981', height: '100%' }}></div>
              </div>
            </div>
          )}

          <button type="submit" disabled={loading} className="teacher-btn teacher-btn-primary" style={{ marginTop: '10px' }}>
            {loading ? 'Uploading PDF...' : '📤 Upload Notes & PDF to Database'}
          </button>
        </form>
      </TeacherCard>

      {/* Existing Uploaded Notes Catalog */}
      <TeacherCard title={`📖 Uploaded Notes Catalog (${notes.length})`}>
        <div className="teacher-table-responsive">
          <table className="teacher-table">
            <thead>
              <tr>
                <th>Title</th>
                <th>Subject</th>
                <th>Faculty Author</th>
                <th>Attachment</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {notes.length > 0 ? (
                notes.map((n) => (
                  <tr key={n._id}>
                    <td><strong>{n.title}</strong></td>
                    <td><span className="teacher-badge teacher-badge-purple">{n.subject}</span></td>
                    <td>{n.uploadedBy}</td>
                    <td>
                      {n.fileUrl ? (
                        <div style={{ display: 'flex', gap: '6px' }}>
                          <a
                            href={`http://localhost:5000${n.fileUrl}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="teacher-btn teacher-btn-secondary teacher-btn-sm"
                          >
                            👁️ View PDF
                          </a>
                          <a
                            href={`http://localhost:5000${n.fileUrl}?download=true`}
                            className="teacher-btn teacher-btn-primary teacher-btn-sm"
                          >
                            💾 Download
                          </a>
                        </div>
                      ) : (
                        <span style={{ color: '#94a3b8', fontSize: '0.8rem' }}>No Attachment</span>
                      )}
                    </td>
                    <td>
                      <button
                        onClick={() => handleDeleteNote(n._id, n.title)}
                        className="teacher-btn teacher-btn-danger teacher-btn-sm"
                      >
                        🗑️ Delete
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" style={{ textAlign: 'center', padding: '30px' }}>
                    <div className="teacher-empty-box">
                      <span className="teacher-empty-icon">📂</span>
                      <p className="teacher-empty-text">No study notes uploaded yet.</p>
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

export default UploadNotes;
