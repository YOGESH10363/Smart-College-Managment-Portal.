import React, { useEffect, useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import ExamLayout from '../../components/exam_dept/ExamLayout';
import ExamPageHeader from '../../components/exam_dept/ExamPageHeader';
import ExamCard from '../../components/exam_dept/ExamCard';
import DashboardCard from '../../components/DashboardCard';
import StatCard from '../../components/StatCard';
import api, { getFileUrl } from '../../services/api';
import Loading from '../../components/Loading';

const ExamDeptDashboard = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const [stats, setStats] = useState({
    upcomingExams: 1,
    pendingResults: 0,
    resultsUnderReview: 0,
    hallTicketsGenerated: 1,
    publishedTimetables: 1,
    candidates: 5
  });

  const [notices, setNotices] = useState([]);
  const [loadingNotices, setLoadingNotices] = useState(true);

  useEffect(() => {
    fetchExamStats();
    fetchExamDeptNotices();
  }, []);

  const fetchExamStats = async () => {
    try {
      const [examRes, resRes] = await Promise.all([
        api.get('/exams'),
        api.get('/results')
      ]);
      setStats(prev => ({
        ...prev,
        upcomingExams: (examRes.data || []).length,
        resultsUnderReview: (resRes.data || []).filter(r => r.status !== 'Published').length
      }));
    } catch (err) {
      console.error('Error fetching exam dept stats:', err);
    }
  };

  const fetchExamDeptNotices = async () => {
    try {
      setLoadingNotices(true);
      const res = await api.get('/notices?role=exam_department');
      setNotices(res.data || []);
      setLoadingNotices(false);
    } catch (err) {
      console.error('Error fetching exam dept notices:', err);
      setLoadingNotices(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <ExamLayout>
      <ExamPageHeader
        icon="📊"
        title="Examination Controller Command Center"
        subtitle={`Welcome back, ${user?.name || 'Exam Controller'}! Examination scheduling, result publishing & hall ticket generation`}
        hideBackBtn={true}
      />

      <div className="stats-grid">
        <StatCard icon="📝" number={stats.upcomingExams} label="Upcoming Exams" color="#2563eb" />
        <StatCard icon="📋" number={stats.resultsUnderReview} label="Draft Results Queue" color="#f59e0b" />
        <StatCard icon="🎫" number={stats.hallTicketsGenerated} label="Hall Tickets Issued" color="#10b981" />
        <StatCard icon="👥" number={stats.candidates} label="Exam Candidates" color="#7c3aed" />
      </div>

      <div className="dashboard-grid">
        <DashboardCard title="Result Review & Publishing Queue" description="Review marks uploaded by teachers, approve & publish to students" icon="📈" buttonText="Review Queue" route="/exam-dept/results" />
        <DashboardCard title="Exam Schedules & Timetables" description="Create & manage Internal, Semester, Practical & ATKT timetables" icon="🗓️" buttonText="Schedules" route="/exam-dept/schedule" />
        <DashboardCard title="Hall Ticket Publisher" description="Generate & issue candidate examination hall tickets" icon="🎟️" buttonText="Hall Tickets" route="/exam-dept/hall-tickets" />
        <DashboardCard title="Contact Directory" description="Contact HODs, Teaching Faculty & Office Staff" icon="📞" buttonText="Open Directory" route="/contacts" />
        <DashboardCard title="Logout" description="Exit from exam portal safely" icon="🚪" buttonText="Logout" variant="logout" onClick={handleLogout} />
      </div>

      {/* Exam Department Notices Feed */}
      <ExamCard title={`📢 Examination Department Notices (${notices.length})`} style={{ marginTop: '24px' }}>
        {loadingNotices ? (
          <Loading message="Loading exam department notices..." />
        ) : notices.length > 0 ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {notices.map((n) => (
              <div key={n._id} style={{ padding: '14px', background: '#eff6ff', borderRadius: '10px', borderLeft: '4px solid #2563eb' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '6px' }}>
                  <h4 style={{ margin: 0, color: '#1e40af', fontSize: '1rem', fontWeight: 800 }}>{n.title}</h4>
                  <span className="exam-badge exam-badge-blue">{n.category || 'Examination'}</span>
                </div>
                <p style={{ margin: '6px 0', color: '#1e3a8a', fontSize: '0.86rem' }}>{n.content}</p>
                {n.fileUrl && (
                  <a href={getFileUrl(n.fileUrl)} target="_blank" rel="noopener noreferrer" style={{ color: '#2563eb', fontSize: '0.8rem', fontWeight: 700 }}>
                    📎 View Notice PDF
                  </a>
                )}
                <small style={{ color: '#3b82f6', display: 'block', marginTop: '6px', fontSize: '0.76rem' }}>
                  Target: {Array.isArray(n.targetAudience) ? n.targetAudience.join(', ') : n.targetAudience} | Posted by: {n.postedBy || 'Admin'}
                </small>
              </div>
            ))}
          </div>
        ) : (
          <p style={{ textAlign: 'center', color: '#64748b', padding: '16px' }}>No examination notices published yet.</p>
        )}
      </ExamCard>
    </ExamLayout>
  );
};

export default ExamDeptDashboard;
