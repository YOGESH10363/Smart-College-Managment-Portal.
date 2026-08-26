import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../../context/AuthContext';
import AdminLayout from '../../components/admin/AdminLayout';
import AdminPageHeader from '../../components/admin/AdminPageHeader';
import AdminCard from '../../components/admin/AdminCard';
import api, { getFileUrl } from '../../services/api';
import Loading from '../../components/Loading';

const AUDIENCE_OPTIONS = [
  'All Users',
  'Students',
  'Teachers',
  'Librarians',
  'Office Staff',
  'Exam Department',
  'Teaching Staff',
  'Non-Teaching Staff'
];

const CATEGORY_OPTIONS = [
  'General',
  'Academic',
  'Examination',
  'Library',
  'Fees',
  'Events',
  'Urgent',
  'Administrative'
];

const AdminNoticeManagement = () => {
  const { user } = useContext(AuthContext);
  const [notices, setNotices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState({ type: '', text: '' });

  // Filters State
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [audienceFilter, setAudienceFilter] = useState('all');

  // Form / Modal State
  const [showForm, setShowForm] = useState(false);
  const [editingNotice, setEditingNotice] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    title: '',
    content: '',
    category: 'General',
    priority: 'Normal',
    status: 'Published',
    publishDate: new Date().toISOString().split('T')[0],
    expiresAt: '',
    targetAudience: ['All Users'],
    postedBy: user?.name || 'Admin Office'
  });

  useEffect(() => {
    fetchNotices();
  }, [statusFilter, categoryFilter, priorityFilter, audienceFilter]);

  const fetchNotices = async () => {
    try {
      setLoading(true);
      const queryParams = new URLSearchParams({
        role: 'all_admin',
        status: statusFilter,
        category: categoryFilter,
        priority: priorityFilter,
        audience: audienceFilter,
        search: searchTerm
      }).toString();

      const res = await api.get(`/notices?${queryParams}`);
      setNotices(res.data || []);
      setLoading(false);
    } catch (err) {
      console.error('Error fetching notices:', err);
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleAudienceCheckbox = (opt) => {
    let updated = [...formData.targetAudience];
    if (opt === 'All Users') {
      if (updated.includes('All Users')) {
        updated = [];
      } else {
        updated = ['All Users'];
      }
    } else {
      if (updated.includes('All Users')) {
        updated = updated.filter(a => a !== 'All Users');
      }
      if (updated.includes(opt)) {
        updated = updated.filter(a => a !== opt);
      } else {
        updated.push(opt);
      }
    }
    if (updated.length === 0) updated = ['All Users'];
    setFormData({ ...formData, targetAudience: updated });
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 15 * 1024 * 1024) {
        setMessage({ type: 'danger', text: 'Attachment file size must be less than 15 MB.' });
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
      setMessage({ type: 'danger', text: 'Title and Content/Description are required.' });
      return;
    }

    setSubmitting(true);
    try {
      const data = new FormData();
      data.append('title', formData.title);
      data.append('content', formData.content);
      data.append('category', formData.category);
      data.append('priority', formData.priority);
      data.append('status', formData.status);
      data.append('publishDate', formData.publishDate);
      if (formData.expiresAt) data.append('expiresAt', formData.expiresAt);
      data.append('targetAudience', JSON.stringify(formData.targetAudience));
      data.append('postedBy', user?.name || 'Admin Office');

      if (selectedFile) {
        data.append('file', selectedFile);
      }

      if (editingNotice) {
        await api.put(`/notices/${editingNotice._id}`, data, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        setMessage({ type: 'success', text: `Notice "${formData.title}" updated successfully in MongoDB!` });
      } else {
        await api.post('/notices', data, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        setMessage({ type: 'success', text: `Notice "${formData.title}" created & published successfully!` });
      }

      resetForm();
      fetchNotices();
      setSubmitting(false);
    } catch (err) {
      console.error('Error saving notice:', err);
      setMessage({ type: 'danger', text: err.response?.data?.message || 'Error saving notice.' });
      setSubmitting(false);
    }
  };

  const handleToggleStatus = async (notice) => {
    try {
      await api.patch(`/notices/${notice._id}/status`);
      setMessage({ type: 'success', text: `Notice "${notice.title}" status toggled!` });
      fetchNotices();
    } catch (err) {
      setMessage({ type: 'danger', text: 'Failed to update notice status.' });
    }
  };

  const handleDelete = async (id, title) => {
    if (!window.confirm(`Are you sure you want to delete notice "${title}" from MongoDB?`)) return;
    try {
      await api.delete(`/notices/${id}`);
      setMessage({ type: 'success', text: `Notice "${title}" deleted.` });
      fetchNotices();
    } catch (err) {
      setMessage({ type: 'danger', text: 'Failed to delete notice.' });
    }
  };

  const startEdit = (notice) => {
    setEditingNotice(notice);
    setFormData({
      title: notice.title || '',
      content: notice.content || '',
      category: notice.category || 'General',
      priority: notice.priority || 'Normal',
      status: notice.status || 'Published',
      publishDate: notice.publishDate ? new Date(notice.publishDate).toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
      expiresAt: notice.expiresAt ? new Date(notice.expiresAt).toISOString().split('T')[0] : '',
      targetAudience: Array.isArray(notice.targetAudience) ? notice.targetAudience : [notice.targetAudience || 'All Users'],
      postedBy: notice.postedBy || user?.name || 'Admin Office'
    });
    setSelectedFile(null);
    setShowForm(true);
  };

  const resetForm = () => {
    setFormData({
      title: '',
      content: '',
      category: 'General',
      priority: 'Normal',
      status: 'Published',
      publishDate: new Date().toISOString().split('T')[0],
      expiresAt: '',
      targetAudience: ['All Users'],
      postedBy: user?.name || 'Admin Office'
    });
    setSelectedFile(null);
    setEditingNotice(null);
    setShowForm(false);
  };

  const filteredNotices = notices.filter(n =>
    n.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    n.content?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <AdminLayout>
      <AdminPageHeader
        icon="📢"
        title="Notice & Circular Management"
        subtitle="Create, edit, target & publish institutional notices to Students, Faculty & Staff"
        extraAction={
          <button
            onClick={() => { resetForm(); setShowForm(!showForm); }}
            className={`admin-btn ${showForm ? 'admin-btn-secondary' : 'admin-btn-success'}`}
          >
            {showForm ? '❌ Close Form' : '➕ Create Notice'}
          </button>
        }
      />

      {message.text && (
        <div className={`admin-badge ${message.type === 'success' ? 'admin-badge-success' : 'admin-badge-danger'}`} style={{ width: '100%', padding: '12px 18px', marginBottom: '20px', fontSize: '0.88rem', borderRadius: '12px' }}>
          {message.type === 'success' ? '✅' : '⚠️'} {message.text}
        </div>
      )}

      {/* Create / Edit Notice Form Box */}
      {showForm && (
        <AdminCard title={editingNotice ? `✏️ Edit Notice: ${editingNotice.title}` : '📢 Create & Publish New Notice'} style={{ borderTop: '4px solid #7e22ce' }}>
          <form onSubmit={handleSubmit}>
            <div className="admin-form-group">
              <label className="admin-label">Notice Heading / Title *</label>
              <input
                type="text"
                className="admin-input"
                name="title"
                placeholder="e.g. Semester End Theory Examination Form Submission Schedule"
                value={formData.title}
                onChange={handleInputChange}
                required
              />
            </div>

            <div className="admin-grid-3">
              <div className="admin-form-group">
                <label className="admin-label">Category *</label>
                <select name="category" className="admin-select" value={formData.category} onChange={handleInputChange} required>
                  {CATEGORY_OPTIONS.map((cat, idx) => (
                    <option key={idx} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>
              <div className="admin-form-group">
                <label className="admin-label">Priority Level *</label>
                <select name="priority" className="admin-select" value={formData.priority} onChange={handleInputChange}>
                  <option value="Normal">Normal Priority</option>
                  <option value="Important">Important</option>
                  <option value="Urgent">Urgent Circular</option>
                </select>
              </div>
              <div className="admin-form-group">
                <label className="admin-label">Publication Status *</label>
                <select name="status" className="admin-select" value={formData.status} onChange={handleInputChange}>
                  <option value="Published">Published (Live)</option>
                  <option value="Draft">Save as Draft</option>
                  <option value="Expired">Expired</option>
                </select>
              </div>
            </div>

            <div className="admin-grid-2">
              <div className="admin-form-group">
                <label className="admin-label">Publish Date *</label>
                <input type="date" className="admin-input" name="publishDate" value={formData.publishDate} onChange={handleInputChange} required />
              </div>
              <div className="admin-form-group">
                <label className="admin-label">Expiry Date (Optional)</label>
                <input type="date" className="admin-input" name="expiresAt" value={formData.expiresAt} onChange={handleInputChange} />
              </div>
            </div>

            {/* Target Audience Checkboxes */}
            <div className="admin-form-group" style={{ background: '#f8fafc', padding: '16px', borderRadius: '14px', border: '1.5px solid #cbd5e1' }}>
              <label className="admin-label" style={{ marginBottom: '10px', display: 'block', color: '#1e1b4b', fontWeight: 800 }}>
                🎯 Target Audience (Select Multiple Roles) *
              </label>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '10px' }}>
                {AUDIENCE_OPTIONS.map((opt, idx) => {
                  const isChecked = formData.targetAudience.includes(opt);
                  return (
                    <label key={idx} style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '0.86rem', fontWeight: isChecked ? 700 : 500, color: isChecked ? '#7e22ce' : '#334155' }}>
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => handleAudienceCheckbox(opt)}
                        style={{ width: '16px', height: '16px', accentColor: '#7e22ce' }}
                      />
                      {opt}
                    </label>
                  );
                })}
              </div>
              <small style={{ color: '#64748b', marginTop: '8px', display: 'block' }}>
                Selected Audience: <strong style={{ color: '#7e22ce' }}>{formData.targetAudience.join(', ')}</strong>
              </small>
            </div>

            <div className="admin-form-group">
              <label className="admin-label">Attach PDF / Document / Circular (Optional, Max 15 MB)</label>
              <input type="file" className="admin-input" accept=".pdf,.doc,.docx,.jpg,.jpeg,.png" onChange={handleFileChange} />
              {selectedFile && (
                <small style={{ color: '#16a34a', fontWeight: 700, display: 'block', marginTop: '4px' }}>
                  📎 Attached File: {selectedFile.name}
                </small>
              )}
            </div>

            <div className="admin-form-group">
              <label className="admin-label">Notice Description / Detailed Content *</label>
              <textarea
                name="content"
                className="admin-textarea"
                rows="4"
                placeholder="Write full notice details for targeted recipients..."
                value={formData.content}
                onChange={handleInputChange}
                required
              />
            </div>

            <div style={{ display: 'flex', gap: '10px', marginTop: '14px' }}>
              <button type="submit" disabled={submitting} className="admin-btn admin-btn-primary">
                {submitting ? 'Saving...' : (editingNotice ? '💾 Update Notice' : '📢 Save & Publish Notice')}
              </button>
              <button type="button" className="admin-btn admin-btn-secondary" onClick={resetForm}>
                Cancel
              </button>
            </div>
          </form>
        </AdminCard>
      )}

      {/* Notice Roster Table */}
      <AdminCard
        title={`📋 Campus Notices & Circulars (${filteredNotices.length})`}
        extraHeader={
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            <select className="admin-select" value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)} style={{ width: '140px', padding: '6px 10px', fontSize: '0.8rem' }}>
              <option value="all">Category: All</option>
              {CATEGORY_OPTIONS.map((c, i) => <option key={i} value={c}>{c}</option>)}
            </select>

            <select className="admin-select" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} style={{ width: '130px', padding: '6px 10px', fontSize: '0.8rem' }}>
              <option value="all">Status: All</option>
              <option value="Published">Published</option>
              <option value="Draft">Draft</option>
              <option value="Expired">Expired</option>
            </select>

            <select className="admin-select" value={priorityFilter} onChange={(e) => setPriorityFilter(e.target.value)} style={{ width: '130px', padding: '6px 10px', fontSize: '0.8rem' }}>
              <option value="all">Priority: All</option>
              <option value="Normal">Normal</option>
              <option value="Important">Important</option>
              <option value="Urgent">Urgent</option>
            </select>

            <input
              type="text"
              className="admin-input"
              placeholder="🔍 Search title..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{ width: '180px', padding: '6px 10px', fontSize: '0.8rem' }}
            />
          </div>
        }
      >
        {loading ? (
          <Loading message="Loading MongoDB notices..." />
        ) : (
          <div className="admin-table-responsive">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Notice Heading</th>
                  <th>Category</th>
                  <th>Priority</th>
                  <th>Target Audience</th>
                  <th>Status</th>
                  <th>Publish Date</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredNotices.length > 0 ? (
                  filteredNotices.map((n) => {
                    const audList = Array.isArray(n.targetAudience) ? n.targetAudience : [n.targetAudience || 'All Users'];
                    return (
                      <tr key={n._id}>
                        <td style={{ maxWidth: '280px' }}>
                          <strong>{n.title}</strong>
                          <p style={{ fontSize: '0.78rem', color: '#64748b', margin: '2px 0 0', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                            {n.content}
                          </p>
                          {n.fileUrl && (
                            <a href={getFileUrl(n.fileUrl)} target="_blank" rel="noopener noreferrer" style={{ color: '#7e22ce', fontSize: '0.75rem', fontWeight: 700, textDecoration: 'none' }}>
                              📎 View Attachment PDF
                            </a>
                          )}
                        </td>
                        <td><span className="admin-badge admin-badge-info">{n.category || 'General'}</span></td>
                        <td>
                          <span className={`admin-badge ${n.priority === 'Urgent' ? 'admin-badge-danger' : n.priority === 'Important' || n.priority === 'High' ? 'admin-badge-warning' : 'admin-badge-purple'}`}>
                            {n.priority || 'Normal'}
                          </span>
                        </td>
                        <td>
                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '3px' }}>
                            {audList.map((aud, idx) => (
                              <span key={idx} className="admin-badge admin-badge-purple" style={{ fontSize: '0.7rem' }}>{aud}</span>
                            ))}
                          </div>
                        </td>
                        <td>
                          <button
                            onClick={() => handleToggleStatus(n)}
                            className={`admin-badge ${n.status === 'Published' ? 'admin-badge-success' : n.status === 'Expired' ? 'admin-badge-danger' : 'admin-badge-warning'}`}
                            style={{ cursor: 'pointer', border: 'none' }}
                          >
                            {n.status || 'Published'}
                          </button>
                        </td>
                        <td><small>{n.publishDate ? new Date(n.publishDate).toLocaleDateString() : (n.createdAt ? new Date(n.createdAt).toLocaleDateString() : 'Today')}</small></td>
                        <td>
                          <div style={{ display: 'flex', gap: '4px' }}>
                            <button onClick={() => startEdit(n)} className="admin-btn admin-btn-secondary admin-btn-sm">
                              ✏️ Edit
                            </button>
                            <button onClick={() => handleDelete(n._id, n.title)} className="admin-btn admin-btn-danger admin-btn-sm">
                              🗑️
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan="7" style={{ textAlign: 'center', padding: '30px' }}>
                      No notices match the selected criteria.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </AdminCard>
    </AdminLayout>
  );
};

export default AdminNoticeManagement;
