import React, { useEffect, useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import LibrarianLayout from '../../components/librarian/LibrarianLayout';
import LibrarianPageHeader from '../../components/librarian/LibrarianPageHeader';
import LibrarianCard from '../../components/librarian/LibrarianCard';
import DashboardCard from '../../components/DashboardCard';
import StatCard from '../../components/StatCard';
import api, { getFileUrl } from '../../services/api';
import Loading from '../../components/Loading';

const LibrarianDashboard = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const [stats, setStats] = useState({
    totalBooks: 1000,
    availableBooks: 996,
    issuedBooks: 4,
    activeBorrowers: 5
  });

  const [notices, setNotices] = useState([]);
  const [loadingNotices, setLoadingNotices] = useState(true);

  useEffect(() => {
    fetchLibraryStats();
    fetchLibrarianNotices();
  }, []);

  const fetchLibraryStats = async () => {
    try {
      const res = await api.get('/books?limit=1');
      if (res.data) {
        setStats(prev => ({ ...prev, totalBooks: res.data.total || 1000 }));
      }
    } catch (err) {
      console.error('Error fetching library stats:', err);
    }
  };

  const fetchLibrarianNotices = async () => {
    try {
      setLoadingNotices(true);
      const res = await api.get('/notices?role=librarian');
      setNotices(res.data || []);
      setLoadingNotices(false);
    } catch (err) {
      console.error('Error fetching librarian notices:', err);
      setLoadingNotices(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <LibrarianLayout>
      <LibrarianPageHeader
        icon="📚"
        title="Central Library Management Desk"
        subtitle={`Welcome back, ${user?.name || 'Chief Librarian'}! 1000+ catalog book management, issue/return desk & borrower records`}
        hideBackBtn={true}
      />

      <div className="stats-grid">
        <StatCard icon="📚" number={stats.totalBooks} label="Total Book Catalog" color="#d97706" />
        <StatCard icon="📖" number={stats.availableBooks} label="Available Copies" color="#10b981" />
        <StatCard icon="📕" number={stats.issuedBooks} label="Currently Issued" color="#2563eb" />
        <StatCard icon="👥" number={stats.activeBorrowers} label="Active Borrowers" color="#7c3aed" />
      </div>

      <div className="dashboard-grid">
        <DashboardCard title="1000+ Book Catalog Management" description="Search, add, edit & manage library book stock across all 30 departments" icon="📚" buttonText="Manage Catalog" route="/librarian/books" />
        <DashboardCard title="Issue Book Desk" description="Issue books to students, check borrowing limit & calculate due date" icon="📖" buttonText="Issue Book" route="/librarian/issue-books" />
        <DashboardCard title="Return & Renew Desk" description="Process book returns, extend due dates & increment available stock" icon="🔄" buttonText="Return / Renew" route="/librarian/return-books" />
        <DashboardCard title="Contact Directory" description="Contact HODs, Teaching Faculty & Office Personnel" icon="📞" buttonText="Open Directory" route="/contacts" />
        <DashboardCard title="Logout" description="Exit from library desk safely" icon="🚪" buttonText="Logout" variant="logout" onClick={handleLogout} />
      </div>

      {/* Librarian Notices Feed */}
      <LibrarianCard title={`📢 Library & Campus Notices (${notices.length})`} style={{ marginTop: '24px' }}>
        {loadingNotices ? (
          <Loading message="Loading library notices..." />
        ) : notices.length > 0 ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {notices.map((n) => (
              <div key={n._id} style={{ padding: '14px', background: '#fffbe8', borderRadius: '10px', borderLeft: '4px solid #d97706' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '6px' }}>
                  <h4 style={{ margin: 0, color: '#92400e', fontSize: '1rem', fontWeight: 800 }}>{n.title}</h4>
                  <span className="librarian-badge librarian-badge-warning">{n.category || 'General'}</span>
                </div>
                <p style={{ margin: '6px 0', color: '#78350f', fontSize: '0.86rem' }}>{n.content}</p>
                {n.fileUrl && (
                  <a href={getFileUrl(n.fileUrl)} target="_blank" rel="noopener noreferrer" style={{ color: '#d97706', fontSize: '0.8rem', fontWeight: 700 }}>
                    📎 View Notice PDF
                  </a>
                )}
                <small style={{ color: '#a16207', display: 'block', marginTop: '6px', fontSize: '0.76rem' }}>
                  Target: {Array.isArray(n.targetAudience) ? n.targetAudience.join(', ') : n.targetAudience} | Posted by: {n.postedBy || 'Admin'}
                </small>
              </div>
            ))}
          </div>
        ) : (
          <p style={{ textAlign: 'center', color: '#64748b', padding: '16px' }}>No library notices published yet.</p>
        )}
      </LibrarianCard>
    </LibrarianLayout>
  );
};

export default LibrarianDashboard;
