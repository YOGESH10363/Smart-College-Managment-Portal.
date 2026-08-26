import React, { useState, useEffect } from 'react';
import StudentLayout from '../../components/student/StudentLayout';
import StudentPageHeader from '../../components/StudentPageHeader';
import StudentCard from '../../components/student/StudentCard';
import api from '../../services/api';
import Loading from '../../components/Loading';

const Notices = () => {
  const [notices, setNotices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchNotices();
  }, []);

  const fetchNotices = async () => {
    try {
      const res = await api.get('/notices?role=student');
      setNotices(res.data || []);
      setLoading(false);
    } catch (err) {
      console.error('Error fetching student notices:', err);
      setLoading(false);
    }
  };

  const filteredNotices = notices.filter(n =>
    n.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    n.content.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <StudentLayout>
      <StudentPageHeader
        icon="📢"
        title="College Notices & Circulars"
        subtitle="Official institution announcements, circulars & PDF documents for Students"
      />

      <StudentCard
        title={`📢 Student Announcements (${filteredNotices.length})`}
        extraHeader={
          <input
            type="text"
            className="student-input"
            placeholder="🔍 Search notices..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{ width: '280px', padding: '7px 12px', fontSize: '0.85rem' }}
          />
        }
      >
        {loading ? (
          <Loading message="Loading announcements..." />
        ) : filteredNotices.length > 0 ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {filteredNotices.map((notice) => (
              <StudentCard
                key={notice._id}
                style={{
                  marginBottom: 0,
                  borderLeft: `5px solid ${notice.priority === 'Urgent' ? '#dc2626' : notice.priority === 'Important' || notice.priority === 'High' ? '#b45309' : '#7e22ce'}`
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', flexWrap: 'wrap', gap: '8px' }}>
                  <h3 style={{ color: '#0f172a', fontSize: '1.15rem', fontWeight: 800 }}>{notice.title}</h3>
                  <div style={{ display: 'flex', gap: '6px' }}>
                    <span className={`student-badge ${notice.priority === 'Urgent' ? 'student-badge-danger' : notice.priority === 'Important' || notice.priority === 'High' ? 'student-badge-warning' : 'student-badge-purple'}`}>
                      {notice.priority || 'Normal'}
                    </span>
                    <span className="student-badge student-badge-info">{notice.category || 'General'}</span>
                  </div>
                </div>

                <p style={{ color: '#475569', lineHeight: 1.5, fontSize: '0.9rem', marginBottom: '12px', whitespace: 'pre-line' }}>
                  {notice.content}
                </p>

                {notice.fileUrl && (
                  <div style={{ display: 'flex', gap: '8px', marginTop: '10px' }}>
                    <a
                      href={`http://localhost:5000${notice.fileUrl}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="student-btn student-btn-secondary student-btn-sm"
                    >
                      👁️ View Notice PDF
                    </a>
                    <a
                      href={`http://localhost:5000${notice.fileUrl}?download=true`}
                      className="student-btn student-btn-primary student-btn-sm"
                    >
                      💾 Download Attachment
                    </a>
                  </div>
                )}

                <small style={{ color: '#64748b', display: 'block', marginTop: '10px', fontSize: '0.78rem' }}>
                  Posted by: <strong>{notice.postedBy || 'Admin Office'}</strong> | Date: {notice.publishDate ? new Date(notice.publishDate).toLocaleDateString() : (notice.createdAt ? new Date(notice.createdAt).toLocaleDateString() : 'Recent')}
                </small>
              </StudentCard>
            ))}
          </div>
        ) : (
          <div className="student-empty-box">
            <span className="student-empty-icon">📢</span>
            <p className="student-empty-text">No active announcements found for students.</p>
          </div>
        )}
      </StudentCard>
    </StudentLayout>
  );
};

export default Notices;
