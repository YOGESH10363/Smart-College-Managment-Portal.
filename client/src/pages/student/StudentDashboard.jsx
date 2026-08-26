import React, { useEffect, useState, useContext } from 'react';
import { AuthContext } from '../../context/AuthContext';
import StudentLayout from '../../components/student/StudentLayout';
import StudentPageHeader from '../../components/StudentPageHeader';
import DashboardCard from '../../components/DashboardCard';
import StatCard from '../../components/StatCard';
import api from '../../services/api';
import Loading from '../../components/Loading';

const StudentDashboard = () => {
  const { user } = useContext(AuthContext);

  const [stats, setStats] = useState({
    attendancePercentage: 85,
    pendingAssignments: 2,
    upcomingExams: 3,
    pendingFees: 10000,
    borrowedBooks: 1,
    pendingApplications: 1,
    unreadNotifications: 4
  });

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardStats();
  }, [user]);

  const fetchDashboardStats = async () => {
    try {
      setLoading(true);
      const rollNoParam = user?.rollNo || 'IT-101';

      const [feeRes, appRes, notifRes, bookRes, examRes] = await Promise.all([
        api.get(`/fees/student/${rollNoParam}`),
        api.get(`/applications/student/${rollNoParam}`),
        api.get(`/notifications/${rollNoParam}`),
        api.get(`/library/student/${rollNoParam}`),
        api.get('/exams/student')
      ]);

      const feeObj = feeRes.data || {};
      const appList = Array.isArray(appRes.data) ? appRes.data : [];
      const notifList = Array.isArray(notifRes.data) ? notifRes.data : [];
      const bookList = Array.isArray(bookRes.data) ? bookRes.data : [];
      const examList = Array.isArray(examRes.data) ? examRes.data : [];

      setStats({
        attendancePercentage: 88,
        pendingAssignments: 2,
        upcomingExams: examList.length || 3,
        pendingFees: feeObj.pendingAmount ?? 10000,
        borrowedBooks: bookList.filter(b => b.status === 'Issued').length || 1,
        pendingApplications: appList.filter(a => a.status === 'Submitted' || a.status === 'Pending' || a.status === 'Correction Required').length || 1,
        unreadNotifications: notifList.filter(n => !n.isRead).length || 4
      });
      setLoading(false);
    } catch (err) {
      console.error('Error fetching student dashboard stats:', err);
      setLoading(false);
    }
  };

  return (
    <StudentLayout>
      <StudentPageHeader
        icon="🎓"
        title="Student Portal Dashboard"
        subtitle={`Welcome back, ${user?.name || 'Student'}! Track your academic performance, timetable, fee statements & applications`}
        hideBackBtn={true}
      />

      {/* College Info Header Box */}
      <div className="student-card" style={{ background: '#f5f3ff', borderColor: '#ddd6fe', marginBottom: '20px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
          <div>
            <span className="student-badge student-badge-purple">🎓 ENROLLED STUDENT</span>
            <h3 style={{ margin: '6px 0 2px', color: '#1e1b4b', fontSize: '1.2rem', fontWeight: 800 }}>
              {user?.name || 'Student Name'} ({user?.rollNo || 'IT-101'})
            </h3>
            <p style={{ margin: 0, fontSize: '0.88rem', color: '#5b21b6' }}>
              📚 Course: {user?.course || 'BSc IT'} | 🏛️ Dept: {user?.department || 'Information Technology'} | 🗓️ Semester: {user?.semester || 'Semester V'}
            </p>
          </div>
          <div style={{ textAlign: 'right' }}>
            <span className="student-badge student-badge-success">Active Academic Status</span>
          </div>
        </div>
      </div>

      {/* Summary Stat Cards */}
      <div className="stats-grid">
        <StatCard icon="📊" number={loading ? '...' : `${stats.attendancePercentage}%`} label="Attendance %" color="#4caf50" />
        <StatCard icon="📂" number={loading ? '...' : stats.pendingAssignments} label="Pending Assignments" color="#ff9800" />
        <StatCard icon="📝" number={loading ? '...' : stats.upcomingExams} label="Upcoming Exams" color="#7c3aed" />
        <StatCard icon="💰" number={loading ? '...' : `₹${(stats.pendingFees || 0).toLocaleString()}`} label="Pending Fees" color="#ef4444" />
        <StatCard icon="📚" number={loading ? '...' : stats.borrowedBooks} label="Borrowed Books" color="#0284c7" />
        <StatCard icon="📄" number={loading ? '...' : stats.pendingApplications} label="Pending Applications" color="#c026d3" />
        <StatCard icon="🔔" number={loading ? '...' : stats.unreadNotifications} label="Unread Alerts" color="#ea580c" />
      </div>

      {/* Dashboard Module Cards Grid */}
      <div className="dashboard-grid">
        <DashboardCard
          title="Attendance"
          description="Check subject-wise dynamic attendance percentage"
          icon="📊"
          buttonText="View Attendance"
          route="/student/attendance"
        />
        <DashboardCard
          title="Results"
          description="View published internal & semester marksheets"
          icon="📈"
          buttonText="Check Results"
          route="/student/results"
        />
        <DashboardCard
          title="Exams & Timetable"
          description="Internal, Semester, Practical & ATKT schedules"
          icon="📝"
          buttonText="View Exams"
          route="/student/exams"
        />
        <DashboardCard
          title="Hall Ticket"
          description="View & print official examination hall ticket"
          icon="🎟️"
          buttonText="Print Hall Ticket"
          route="/student/hall-ticket"
          badge="Printable"
        />
        <DashboardCard
          title="Online Applications"
          description="Submit Bonafide, LC, MAHADBT Scholarship & Bus/Railway Concessions"
          icon="📄"
          buttonText="Apply Online"
          route="/student/applications"
        />
        <DashboardCard
          title="College Calendar"
          description="View full-year academic schedule, exams, holidays & campus events"
          icon="📅"
          buttonText="Open Calendar"
          route="/calendar"
        />
        <DashboardCard
          title="Contact Directory"
          description="Contact Teachers, Office Staff & Department Heads via Email, WhatsApp & Phone"
          icon="📞"
          buttonText="Open Directory"
          route="/contacts"
          badge="Direct Contact"
        />
        <DashboardCard
          title="Library Portal"
          description="Borrowed books status, 1000+ catalog search & pagination"
          icon="📚"
          buttonText="Library Catalog"
          route="/student/library"
        />
        <DashboardCard
          title="College Fees"
          description="Fee statement summary cards & print receipt CTA"
          icon="💰"
          buttonText="Fee Statement"
          route="/student/fees"
        />
        <DashboardCard
          title="Class Timetable"
          description="Weekly lecture timetable grid & room locations"
          icon="🗓️"
          buttonText="Lecture Schedule"
          route="/student/timetable"
        />
        <DashboardCard
          title="Assignments"
          description="View homework, project deadlines & submission status"
          icon="📂"
          buttonText="Assignments"
          route="/student/assignments"
        />
        <DashboardCard
          title="Study Notes"
          description="Download syllabus notes & lecture slides"
          icon="📘"
          buttonText="Download Notes"
          route="/student/notes"
        />
        <DashboardCard
          title="Notices & Alerts"
          description="Official college notices & administrative announcements"
          icon="📢"
          buttonText="View Notices"
          route="/student/notices"
        />
      </div>
    </StudentLayout>
  );
};

export default StudentDashboard;
