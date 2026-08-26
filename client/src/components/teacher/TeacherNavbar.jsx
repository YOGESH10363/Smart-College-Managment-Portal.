import React, { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';

/**
 * Reusable TeacherNavbar Component (Step 5)
 * Displays institution branding, dynamic logged-in teacher name, FACULTY badge, and logout.
 */
const TeacherNavbar = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  if (!user) return null;

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const displayName = user?.name || 'Faculty Teacher';

  return (
    <nav className="teacher-navbar">
      <Link to="/teacher/dashboard" className="teacher-navbar-brand">
        🏛️ <span>Smart College Management System</span>
      </Link>
      <div className="teacher-navbar-user">
        <span className="teacher-user-name">Welcome, <strong>{displayName}</strong></span>
        <span className="teacher-role-badge">FACULTY TEACHER</span>
        <button onClick={handleLogout} className="teacher-logout-btn">
          🚪 Logout
        </button>
      </div>
    </nav>
  );
};

export default TeacherNavbar;
