import React, { useEffect, useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import AdminLayout from '../../components/admin/AdminLayout';
import AdminPageHeader from '../../components/admin/AdminPageHeader';
import DashboardCard from '../../components/DashboardCard';
import StatCard from '../../components/StatCard';
import api from '../../services/api';

const AdminDashboard = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const [stats, setStats] = useState({
    totalStudents: 0,
    totalTeachers: 0,
    totalUsers: 0,
    totalBooks: 0,
    pendingApplications: 0,
    pendingResults: 0,
    activeColleges: 91
  });

  useEffect(() => {
    fetchAdminDashboardMetrics();
  }, []);

  const fetchAdminDashboardMetrics = async () => {
    try {
      const res = await api.get('/admin/dashboard-stats');
      if (res.data) {
        setStats(res.data);
      }
    } catch (err) {
      console.error('Error fetching admin stats:', err);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <AdminLayout>
      <AdminPageHeader
        icon="🏛️"
        title="Executive Admin Command Center"
        subtitle={`Welcome back, ${user?.name || 'Administrator'}! Central management of 91 active colleges`}
        hideBackBtn={true}
      />

      <div className="stats-grid">
        <StatCard icon="🧑‍🎓" number={stats.totalStudents} label="Total Students" color="#7e22ce" />
        <StatCard icon="👩‍🏫" number={stats.totalTeachers} label="Teaching Staff" color="#059669" />
        <StatCard icon="🔑" number={stats.totalUsers} label="Portal Users" color="#2563eb" />
        <StatCard icon="📚" number={stats.totalBooks} label="Library Books" color="#d97706" />
        <StatCard icon="📄" number={stats.pendingApplications} label="Pending Applications" color="#c026d3" />
        <StatCard icon="📈" number={stats.pendingResults} label="Pending Results" color="#dc2626" />
      </div>

      <div className="dashboard-grid">
        <DashboardCard title="Notice Management" description="Create, edit, publish & target role-based notices" icon="📢" buttonText="Notice Desk" route="/admin/notices" />
        <DashboardCard title="Calendar Management" description="Schedule, edit & publish academic events, exam dates & holidays" icon="📅" buttonText="Calendar Manager" route="/admin/calendar-manage" />
        <DashboardCard title="College Calendar" description="View full-year academic calendar, exam dates & campus events" icon="📅" buttonText="View Calendar" route="/calendar" />
        <DashboardCard title="User Management" description="Create, edit & revoke system user accounts" icon="👥" buttonText="Users" route="/admin/users" />
        <DashboardCard title="Credential Management" description="View user credentials & active accounts" icon="🔑" buttonText="Credentials" route="/admin/credentials" />
        <DashboardCard title="Add Student" description="Enroll new student record into MongoDB" icon="➕" buttonText="Add Student" route="/admin/students/add" />
        <DashboardCard title="Add Teacher" description="Register new faculty member" icon="👩‍🏫" buttonText="Add Teacher" route="/admin/teachers/add" />
        <DashboardCard title="Teaching Staff" description="Faculty directory & course assignments" icon="📚" buttonText="Teaching Staff" route="/admin/teaching-staff" />
        <DashboardCard title="Non-Teaching Staff" description="Office staff, librarians & administrative directory" icon="🏢" buttonText="Non-Teaching" route="/admin/non-teaching-staff" />
        <DashboardCard title="HOD Directory" description="Department Heads contact directory" icon="👨‍💼" buttonText="HOD Contacts" route="/admin/hod-contacts" />
        <DashboardCard title="Departments" description="Manage college academic departments" icon="🏛️" buttonText="Departments" route="/admin/departments" />
        <DashboardCard title="Online Applications" description="Review student certificate & document requests" icon="📄" buttonText="Applications" route="/admin/applications" />
        <DashboardCard title="Fee Statements" description="College annual fee statements & outstanding dues" icon="💰" buttonText="Fee Statements" route="/admin/fees" />
        <DashboardCard title="Exam Results Queue" description="Review & publish draft marksheets" icon="📊" buttonText="Result Queue" route="/admin/results" />
        <DashboardCard title="Credential Recovery" description="Handle account access & password recovery" icon="🛠️" buttonText="Recovery Desk" route="/admin/credential-recovery" />
        <DashboardCard title="Contact Directory" description="Full campus multi-role contact directory" icon="📞" buttonText="Open Directory" route="/contacts" />
        <DashboardCard title="Logout" description="Exit from admin dashboard safely" icon="🚪" buttonText="Logout" variant="logout" onClick={handleLogout} />
      </div>
    </AdminLayout>
  );
};

export default AdminDashboard;
