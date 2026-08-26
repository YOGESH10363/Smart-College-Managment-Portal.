import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../../context/AuthContext';
import StudentLayout from '../../components/student/StudentLayout';
import StudentPageHeader from '../../components/StudentPageHeader';
import StudentCard from '../../components/student/StudentCard';
import api from '../../services/api';
import Loading from '../../components/Loading';

const StudentSupport = () => {
  const { user } = useContext(AuthContext);
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);

  const [formData, setFormData] = useState({
    category: 'Academic Problem',
    title: '',
    description: ''
  });

  const [message, setMessage] = useState({ type: '', text: '' });

  useEffect(() => {
    fetchTickets();
  }, [user]);

  const fetchTickets = async () => {
    try {
      const rollNoParam = user?.rollNo || 'IT-101';
      const res = await api.get('/support');
      const myTickets = (res.data || []).filter(t => t.rollNo === rollNoParam);
      setTickets(myTickets);
      setLoading(false);
    } catch (err) {
      console.error('Error fetching tickets:', err);
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage({ type: '', text: '' });

    if (!formData.title.trim() || !formData.description.trim()) {
      setMessage({ type: 'danger', text: 'Title and Description are required' });
      return;
    }

    try {
      const payload = {
        rollNo: user?.rollNo || 'IT-101',
        studentName: user?.name || 'Student',
        ...formData
      };
      const res = await api.post('/support', payload);
      setMessage({ type: 'success', text: `Support Ticket ${res.data.ticketId} created & assigned to ${res.data.assignedRole.toUpperCase()}!` });
      setFormData({ category: 'Academic Problem', title: '', description: '' });
      fetchTickets();
    } catch (err) {
      setMessage({ type: 'danger', text: 'Failed to create support ticket.' });
    }
  };

  return (
    <StudentLayout>
      <StudentPageHeader
        icon="🎧"
        title="Student Helpdesk & Support"
        subtitle="Submit support tickets & route queries to Teachers, Office, Librarian or Admin"
      />

      {message.text && (
        <div className={`student-badge ${message.type === 'success' ? 'student-badge-success' : 'student-badge-danger'}`} style={{ width: '100%', padding: '12px', marginBottom: '20px', fontSize: '0.88rem' }}>
          {message.type === 'success' ? '✅' : '⚠️'} {message.text}
        </div>
      )}

      {/* Ticket Submission Form */}
      <StudentCard title="📩 Submit New Support Ticket">
        <form onSubmit={handleSubmit}>
          <div className="student-grid-2">
            <div className="student-form-group">
              <label className="student-label">Problem Category *</label>
              <select className="student-select" value={formData.category} onChange={(e) => setFormData({ ...formData, category: e.target.value })} required>
                <option value="Academic Problem">Academic Problem (Routed to Teacher)</option>
                <option value="Library Problem">Library Problem (Routed to Librarian)</option>
                <option value="Fee Problem">Fee Problem (Routed to Office Staff)</option>
                <option value="Exam Problem">Exam Problem (Routed to Exam Dept)</option>
                <option value="Technical Problem">Technical Problem (Routed to Admin)</option>
                <option value="General Problem">General Problem (Routed to Admin)</option>
              </select>
            </div>

            <div className="student-form-group">
              <label className="student-label">Ticket Title *</label>
              <input type="text" className="student-input" placeholder="e.g. Discrepancy in fee statement" value={formData.title} onChange={(e) => setFormData({ ...formData, title: e.target.value })} required />
            </div>
          </div>

          <div className="student-form-group">
            <label className="student-label">Detailed Description *</label>
            <textarea rows="3" className="student-textarea" placeholder="Provide full problem description..." value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} required />
          </div>

          <button type="submit" className="student-btn student-btn-primary" style={{ marginTop: '10px' }}>
            🚀 Submit Support Ticket
          </button>
        </form>
      </StudentCard>

      {/* Ticket History */}
      <StudentCard title={`📜 My Support Tickets (${tickets.length})`}>
        {loading ? (
          <Loading message="Loading support tickets..." />
        ) : (
          <div className="student-table-responsive">
            <table className="student-table">
              <thead>
                <tr>
                  <th>Ticket ID</th>
                  <th>Category</th>
                  <th>Assigned Desk</th>
                  <th>Title</th>
                  <th>Status</th>
                  <th>Desk Response</th>
                </tr>
              </thead>
              <tbody>
                {tickets.length > 0 ? (
                  tickets.map((t) => (
                    <tr key={t._id}>
                      <td><strong>{t.ticketId}</strong></td>
                      <td>{t.category}</td>
                      <td><span className="student-badge student-badge-purple">{t.assignedRole.toUpperCase()}</span></td>
                      <td><strong>{t.title}</strong></td>
                      <td>
                        <span className={`student-badge ${t.status === 'Resolved' ? 'student-badge-success' : 'student-badge-warning'}`}>
                          {t.status}
                        </span>
                      </td>
                      <td>{t.response || 'Pending response'}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="6" style={{ textAlign: 'center', padding: '30px' }}>
                      <div className="student-empty-box">
                        <span className="student-empty-icon">🎧</span>
                        <p className="student-empty-text">No support tickets submitted yet.</p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </StudentCard>
    </StudentLayout>
  );
};

export default StudentSupport;
