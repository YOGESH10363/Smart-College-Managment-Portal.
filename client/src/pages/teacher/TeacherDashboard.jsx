import React, { useEffect, useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import TeacherLayout from '../../components/teacher/TeacherLayout';
import TeacherPageHeader from '../../components/teacher/TeacherPageHeader';
import TeacherCard from '../../components/teacher/TeacherCard';
import DashboardCard from '../../components/DashboardCard';
import StatCard from '../../components/StatCard';
import api, { getFileUrl } from '../../services/api';
import Loading from '../../components/Loading';

const TeacherDashboard = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const [stats, setStats] = useState({
    totalStudents: 5,
    uploadedNotes: 3,
    createdAssignments: 2,
    pendingResults: 1
  });

  const [notices, setNotices] = useState([]);
  const [loadingNotices, setLoadingNotices] = useState(true);

  useEffect(() => {
    fetchTeacherStats();
    fetchTeacherNotices();
  }, [user]);

  const fetchTeacherStats = async () => {
    try {
      const [studentRes, noteRes, assignRes] = await Promise.all([
        api.get('/teacher/students'),
        api.get('/notes'),
        api.get('/assignments')
      ]);

      setStats({
        totalStudents: (studentRes.data || []).length || 5,
        uploadedNotes: (noteRes.data || []).length || 3,
        createdAssignments: (assignRes.data || []).length || 2,
        pendingResults: 1
      });
    } catch (err) {
      console.error('Error fetching teacher stats:', err);
    }
  };

  const fetchTeacherNotices = async () => {
    try {
      setLoadingNotices(true);
      const res = await api.get('/notices?role=teacher');
      setNotices(res.data || []);
      setLoadingNotices(false);
    } catch (err) {
      console.error('Error fetching teacher notices:', err);
      setLoadingNotices(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <TeacherLayout>
      <TeacherPageHeader
        icon="👩‍🏫"
        title="Faculty Academic Desk"
        subtitle={`Welcome back, ${user?.name || 'Professor'}! Lecture attendance, study notes, assignments & result evaluation`}
        hideBackBtn={true}
      />

      {/* Dynamic Faculty Stats Grid */}
      <div className="stats-grid">
        <StatCard icon="🧑‍🎓" number={stats.totalStudents} label="Department Students" color="#10b981" />
        <StatCard icon="📂" number={stats.uploadedNotes} label="Uploaded Notes" color="#0284c7" />
        <StatCard icon="📝" number={stats.createdAssignments} label="Created Assignments" color="#f59e0b" />
        <StatCard icon="📊" number={stats.pendingResults} label="Pending Result Drafts" color="#8b5cf6" />
      </div>

      <div className="dashboard-grid">
        <DashboardCard
          title="College Calendar"
          description="View full-year academic schedule, exam dates, holidays & campus events"
          icon="📅"
          buttonText="Open Calendar"
          route="/calendar"
        />
        <DashboardCard
          title="Contact Directory"
          description="Contact My HOD, Students, Teaching Faculty & Staff via Email, WhatsApp & Phone"
          icon="📞"
          buttonText="Open Directory"
          route="/contacts"
          badge="Direct Contact"
        />
        <DashboardCard
          title="Mark Attendance"
          description="Take daily lecture attendance for student batches with Present/Absent badges"
          icon="📝"
          buttonText="Open Attendance"
          route="/teacher/attendance"
        />
        <DashboardCard
          title="Attendance Report"
          description="Generate batch-wise attendance percentage reports & deficit lists"
          icon="📊"
          buttonText="View Report"
          route="/teacher/attendance-report"
        />
        <DashboardCard
          title="Upload Study Notes"
          description="Publish PDF notes, syllabus slides & reference material for students"
          icon="📘"
          buttonText="Upload Notes"
          route="/teacher/notes"
        />
        <DashboardCard
          title="Create Assignments"
          description="Publish homework assignments, deadlines & evaluate student submissions"
          icon="📂"
          buttonText="Assignments Desk"
          route="/teacher/assignments"
        />
        <DashboardCard
          title="Upload Results"
          description="Draft internal marks, practical scores & semester grade sheets"
          icon="📈"
          buttonText="Upload Results"
          route="/teacher/results"
        />
        <DashboardCard
          title="Post Notice"
          description="Post official department notices & announcements for students"
          icon="📢"
          buttonText="Post Notice"
          route="/teacher/notices"
        />
        <DashboardCard
          title="Student Roster"
          description="View enrolled student profiles, roll numbers & academic records"
          icon="🧑‍🎓"
          buttonText="Student Roster"
          route="/teacher/students"
        />
        <DashboardCard
          title="My Profile"
          description="View faculty designation, department, employee ID & profile details"
          icon="👤"
          buttonText="Faculty Profile"
          route="/teacher/profile"
        />
        <DashboardCard
          title="Change Password"
          description="Update account security password"
          icon="🔒"
          buttonText="Security Settings"
          route="/teacher/change-password"
        />
        <DashboardCard
          title="Logout"
          description="Exit safely from faculty portal"
          icon="🚪"
          buttonText="Logout"
          variant="logout"
          onClick={handleLogout}
        />
      </div>

      {/* Teacher Targeted Notices Feed */}
      <TeacherCard title={`📢 Faculty & Academic Notices (${notices.length})`} style={{ marginTop: '24px' }}>
        {loadingNotices ? (
          <Loading message="Loading faculty notices..." />
        ) : notices.length > 0 ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {notices.map((n) => (
              <div key={n._id} style={{ padding: '14px', background: '#f5f3ff', borderRadius: '10px', borderLeft: '4px solid #7c3aed' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '6px' }}>
                  <h4 style={{ margin: 0, color: '#4c1d95', fontSize: '1rem', fontWeight: 800 }}>{n.title}</h4>
                  <span className="teacher-badge teacher-badge-info">{n.category || 'Academic'}</span>
                </div>
                <p style={{ margin: '6px 0', color: '#5b21b6', fontSize: '0.86rem' }}>{n.content}</p>
                {n.fileUrl && (
                  <a href={getFileUrl(n.fileUrl)} target="_blank" rel="noopener noreferrer" style={{ color: '#7c3aed', fontSize: '0.8rem', fontWeight: 700 }}>
                    📎 View Notice Attachment PDF
                  </a>
                )}
                <small style={{ color: '#6d28d9', display: 'block', marginTop: '6px', fontSize: '0.76rem' }}>
                  Target: {Array.isArray(n.targetAudience) ? n.targetAudience.join(', ') : n.targetAudience} | Posted by: {n.postedBy || 'Admin'}
                </small>
              </div>
            ))}
          </div>
        ) : (
          <p style={{ textAlign: 'center', color: '#64748b', padding: '16px' }}>No faculty notices published yet.</p>
        )}
      </TeacherCard>
    </TeacherLayout>
  );
};

export default TeacherDashboard;
