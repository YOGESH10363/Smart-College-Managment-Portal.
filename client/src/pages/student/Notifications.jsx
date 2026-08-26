import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../../context/AuthContext';
import StudentLayout from '../../components/student/StudentLayout';
import StudentPageHeader from '../../components/StudentPageHeader';
import StudentCard from '../../components/student/StudentCard';
import api from '../../services/api';
import Loading from '../../components/Loading';

const Notifications = () => {
  const { user } = useContext(AuthContext);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchNotifications();
  }, [user]);

  const fetchNotifications = async () => {
    try {
      const rollNoParam = user?.rollNo || 'IT-101';
      const res = await api.get(`/notifications/student/${rollNoParam}`);
      setNotifications(res.data || []);
      setLoading(false);
    } catch (err) {
      console.error('Error fetching notifications:', err);
      setLoading(false);
    }
  };

  const markRead = async (id) => {
    try {
      await api.put(`/notifications/${id}/read`);
      setNotifications(notifications.map(n => n._id === id ? { ...n, isRead: true } : n));
    } catch (err) {
      console.error('Error marking notification read:', err);
    }
  };

  return (
    <StudentLayout>
      <StudentPageHeader
        icon="🔔"
        title="Notifications & Alerts Center"
        subtitle="Real-time alerts, announcements & system notifications"
      />

      <StudentCard title={`📬 My Alerts (${notifications.length})`}>
        {loading ? (
          <Loading message="Loading notifications..." />
        ) : notifications.length > 0 ? (
          <div className="student-grid-2">
            {notifications.map((n) => (
              <StudentCard
                key={n._id}
                style={{
                  marginBottom: 0,
                  borderLeft: n.isRead ? '4px solid #cbd5e1' : '5px solid #7e22ce',
                  background: n.isRead ? '#f8fafc' : '#ffffff'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                  <h3 style={{ color: '#0f172a', fontSize: '1.05rem', fontWeight: 800 }}>{n.title}</h3>
                  <span className={`student-badge ${n.isRead ? 'student-badge-secondary' : 'student-badge-purple'}`}>
                    {n.senderRole ? n.senderRole.toUpperCase() : 'ALERT'}
                  </span>
                </div>

                <p style={{ color: '#475569', fontSize: '0.88rem', margin: '8px 0 14px', lineHeight: 1.45 }}>{n.message}</p>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 'auto' }}>
                  <small style={{ color: '#64748b', fontSize: '0.78rem' }}>Sender: {n.sender || 'System'}</small>
                  {!n.isRead && (
                    <button onClick={() => markRead(n._id)} className="student-btn student-btn-success student-btn-sm">
                      ✓ Mark Read
                    </button>
                  )}
                </div>
              </StudentCard>
            ))}
          </div>
        ) : (
          <div className="student-empty-box">
            <span className="student-empty-icon">🔔</span>
            <p className="student-empty-text">No notifications at present.</p>
          </div>
        )}
      </StudentCard>
    </StudentLayout>
  );
};

export default Notifications;
