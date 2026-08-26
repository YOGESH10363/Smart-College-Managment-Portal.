import React, { useState, useEffect } from 'react';
import AdminLayout from '../../components/admin/AdminLayout';
import AdminPageHeader from '../../components/admin/AdminPageHeader';
import AdminCard from '../../components/admin/AdminCard';
import api from '../../services/api';
import Loading from '../../components/Loading';

const CATEGORIES = [
  'Academic',
  'Internal Examination',
  'Semester Examination',
  'Practical Examination',
  'College Events',
  'Holiday',
  'Admission',
  'Assignment / Submission',
  'Fee Deadline',
  'Application Deadline',
  'Administrative',
  'Other'
];

const AUDIENCE_OPTIONS = ['All Users', 'student', 'teacher', 'librarian', 'office', 'exam_department', 'admin'];

const CalendarManagement = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [submitting, setSubmitting] = useState(false);

  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    date: new Date().toISOString().split('T')[0],
    startTime: '10:00 AM',
    endTime: '05:00 PM',
    venue: 'Main Academic Campus',
    organizer: 'College Administration',
    category: 'Academic',
    priority: 'Normal',
    targetAudience: ['All Users'],
    status: 'Published'
  });

  useEffect(() => {
    fetchEvents();
  }, []);

  const fetchEvents = async () => {
    try {
      setLoading(true);
      const res = await api.get('/events?role=admin');
      setEvents(res.data || []);
      setLoading(false);
    } catch (err) {
      console.error('Error fetching calendar events:', err);
      setLoading(false);
    }
  };

  const handleAudienceToggle = (opt) => {
    if (opt === 'All Users') {
      setFormData({ ...formData, targetAudience: ['All Users'] });
      return;
    }

    let updated = formData.targetAudience.filter(a => a !== 'All Users');
    if (updated.includes(opt)) {
      updated = updated.filter(a => a !== opt);
    } else {
      updated.push(opt);
    }

    if (updated.length === 0) updated = ['All Users'];
    setFormData({ ...formData, targetAudience: updated });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title.trim() || !formData.date || !formData.description.trim()) {
      setMessage({ type: 'danger', text: 'Title, Date, and Description are required.' });
      return;
    }

    setSubmitting(true);
    setMessage({ type: '', text: '' });

    try {
      if (editingId) {
        await api.put(`/events/${editingId}`, formData);
        setMessage({ type: 'success', text: `Calendar event "${formData.title}" updated successfully!` });
      } else {
        await api.post('/events', formData);
        setMessage({ type: 'success', text: `New calendar event "${formData.title}" published & notified to target audience!` });
      }

      resetForm();
      setSubmitting(false);
      fetchEvents();
    } catch (err) {
      setMessage({ type: 'danger', text: 'Error saving calendar event.' });
      setSubmitting(false);
    }
  };

  const startEdit = (evt) => {
    setEditingId(evt._id);
    setFormData({
      title: evt.title || '',
      description: evt.description || '',
      date: evt.date || new Date().toISOString().split('T')[0],
      startTime: evt.startTime || '10:00 AM',
      endTime: evt.endTime || '05:00 PM',
      venue: evt.venue || 'Main Campus',
      organizer: evt.organizer || 'College Admin',
      category: evt.category || 'Academic',
      priority: evt.priority || 'Normal',
      targetAudience: Array.isArray(evt.targetAudience) ? evt.targetAudience : ['All Users'],
      status: evt.status || 'Published'
    });
  };

  const handleDelete = async (id, title) => {
    if (!window.confirm(`Are you sure you want to delete event "${title}"?`)) return;
    try {
      await api.delete(`/events/${id}`);
      setMessage({ type: 'success', text: `Event "${title}" removed from calendar.` });
      fetchEvents();
    } catch (err) {
      setMessage({ type: 'danger', text: 'Failed to delete event.' });
    }
  };

  const resetForm = () => {
    setEditingId(null);
    setFormData({
      title: '',
      description: '',
      date: new Date().toISOString().split('T')[0],
      startTime: '10:00 AM',
      endTime: '05:00 PM',
      venue: 'Main Academic Campus',
      organizer: 'College Administration',
      category: 'Academic',
      priority: 'Normal',
      targetAudience: ['All Users'],
      status: 'Published'
    });
  };

  return (
    <AdminLayout>
      <AdminPageHeader
        icon="📅"
        title="College Calendar & Event Management"
        subtitle="Schedule, edit & publish official academic calendar events, exam dates & holidays"
      />

      {message.text && (
        <div className={`admin-badge ${message.type === 'success' ? 'admin-badge-success' : 'admin-badge-danger'}`} style={{ width: '100%', padding: '12px', marginBottom: '20px', fontSize: '0.88rem', borderRadius: '10px' }}>
          {message.type === 'success' ? '✅' : '⚠️'} {message.text}
        </div>
      )}

      {/* Create / Edit Form Card */}
      <AdminCard title={editingId ? `✏️ Edit Calendar Event: ${formData.title}` : '➕ Add Official Academic / Campus Event'} style={{ borderTop: '4px solid #2563eb', marginBottom: '30px' }}>
        <form onSubmit={handleSubmit}>
          <div className="admin-grid-3">
            <div className="admin-form-group">
              <label className="admin-label">Event Title *</label>
              <input type="text" className="admin-input" placeholder="e.g. Semester V Regular Examination Begins" value={formData.title} onChange={(e) => setFormData({ ...formData, title: e.target.value })} required />
            </div>

            <div className="admin-form-group">
              <label className="admin-label">Event Category *</label>
              <select className="admin-select" value={formData.category} onChange={(e) => setFormData({ ...formData, category: e.target.value })}>
                {CATEGORIES.map((c, i) => <option key={i} value={c}>{c}</option>)}
              </select>
            </div>

            <div className="admin-form-group">
              <label className="admin-label">Date (YYYY-MM-DD) *</label>
              <input type="date" className="admin-input" value={formData.date} onChange={(e) => setFormData({ ...formData, date: e.target.value })} required />
            </div>
          </div>

          <div className="admin-grid-3">
            <div className="admin-form-group">
              <label className="admin-label">Start Time</label>
              <input type="text" className="admin-input" placeholder="e.g. 10:00 AM" value={formData.startTime} onChange={(e) => setFormData({ ...formData, startTime: e.target.value })} />
            </div>

            <div className="admin-form-group">
              <label className="admin-label">End Time</label>
              <input type="text" className="admin-input" placeholder="e.g. 05:00 PM" value={formData.endTime} onChange={(e) => setFormData({ ...formData, endTime: e.target.value })} />
            </div>

            <div className="admin-form-group">
              <label className="admin-label">Venue / Hall Location</label>
              <input type="text" className="admin-input" placeholder="e.g. Main Auditorium / Hall 3" value={formData.venue} onChange={(e) => setFormData({ ...formData, venue: e.target.value })} />
            </div>
          </div>

          <div className="admin-form-group">
            <label className="admin-label">Target Audience Roles *</label>
            <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', background: '#f8fafc', padding: '10px 14px', borderRadius: '8px', border: '1px solid #cbd5e1' }}>
              {AUDIENCE_OPTIONS.map((opt, idx) => (
                <label key={idx} style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.86rem', cursor: 'pointer', fontWeight: 600 }}>
                  <input
                    type="checkbox"
                    checked={formData.targetAudience.includes(opt)}
                    onChange={() => handleAudienceToggle(opt)}
                  />
                  <span>{opt}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="admin-form-group">
            <label className="admin-label">Detailed Description / Instructions *</label>
            <textarea className="admin-textarea" rows="3" placeholder="Provide event details..." value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} required />
          </div>

          <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
            <button type="submit" disabled={submitting} className="admin-btn admin-btn-primary">
              {submitting ? 'Saving Event...' : editingId ? '💾 Save Changes' : '🚀 Publish Calendar Event'}
            </button>
            {editingId && (
              <button type="button" onClick={resetForm} className="admin-btn admin-btn-secondary">
                Cancel
              </button>
            )}
          </div>
        </form>
      </AdminCard>

      {/* Roster Table Card */}
      <AdminCard title={`📅 Configured Calendar Events (${events.length})`}>
        {loading ? (
          <Loading message="Loading calendar events..." />
        ) : (
          <div className="admin-table-responsive">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Title</th>
                  <th>Category</th>
                  <th>Time & Venue</th>
                  <th>Target Audience</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {events.length > 0 ? (
                  events.map((evt) => (
                    <tr key={evt._id}>
                      <td><strong>{evt.date}</strong></td>
                      <td>{evt.title}</td>
                      <td><span className="admin-badge admin-badge-purple">{evt.category}</span></td>
                      <td><small>{evt.startTime || evt.time} | {evt.venue}</small></td>
                      <td><small>{Array.isArray(evt.targetAudience) ? evt.targetAudience.join(', ') : 'All'}</small></td>
                      <td>
                        <span className={`admin-badge ${evt.status === 'Published' ? 'admin-badge-success' : 'admin-badge-warning'}`}>
                          {evt.status}
                        </span>
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: '4px' }}>
                          <button onClick={() => startEdit(evt)} className="admin-btn admin-btn-secondary admin-btn-sm">
                            ✏️ Edit
                          </button>
                          <button onClick={() => handleDelete(evt._id, evt.title)} className="admin-btn admin-btn-danger admin-btn-sm">
                            🗑️
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="7" style={{ textAlign: 'center', padding: '30px' }}>No calendar events configured yet.</td>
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

export default CalendarManagement;
