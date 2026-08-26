import React, { useState, useEffect } from 'react';
import StudentLayout from '../../components/student/StudentLayout';
import StudentPageHeader from '../../components/StudentPageHeader';
import StudentCard from '../../components/student/StudentCard';
import api from '../../services/api';
import Loading from '../../components/Loading';

const StudentEvents = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchEvents();
  }, []);

  const fetchEvents = async () => {
    try {
      const res = await api.get('/events');
      setEvents(res.data || []);
      setLoading(false);
    } catch (err) {
      console.error('Error fetching events:', err);
      setLoading(false);
    }
  };

  return (
    <StudentLayout>
      <StudentPageHeader
        icon="🎉"
        title="College Events & Cultural Programs"
        subtitle="Upcoming campus events, workshops & cultural activities"
      />

      <StudentCard title={`📅 Scheduled Events (${events.length})`}>
        {loading ? (
          <Loading message="Loading events..." />
        ) : events.length > 0 ? (
          <div className="student-grid-3">
            {events.map((ev) => (
              <StudentCard key={ev._id} style={{ marginBottom: 0, borderTop: '4px solid #7e22ce' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                  <span className="student-badge student-badge-purple">📍 {ev.venue}</span>
                  <span className="student-badge student-badge-info">{ev.date}</span>
                </div>
                <h3 style={{ color: '#0f172a', fontSize: '1.1rem', fontWeight: 800, marginBottom: '6px' }}>{ev.title}</h3>
                <p style={{ color: '#475569', fontSize: '0.85rem', marginBottom: '12px', lineHeight: 1.45 }}>{ev.description}</p>
                <small style={{ color: '#64748b', fontSize: '0.78rem', marginTop: 'auto', display: 'block' }}>
                  Organizer: <strong>{ev.organizer || 'College Committee'}</strong> | Time: {ev.time || '10:00 AM'}
                </small>
              </StudentCard>
            ))}
          </div>
        ) : (
          <div className="student-empty-box">
            <span className="student-empty-icon">🎉</span>
            <p className="student-empty-text">No upcoming campus events scheduled.</p>
          </div>
        )}
      </StudentCard>
    </StudentLayout>
  );
};

export default StudentEvents;
