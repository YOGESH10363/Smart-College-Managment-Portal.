import React, { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';

/**
 * Reusable StudentNavbar Component (Step 5 & 13)
 * Displays institution branding, dynamic logged-in student name, STUDENT badge, and logout.
 */
const StudentNavbar = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  if (!user) return null;

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const displayName = user?.name || 'Student';

  return (
    <nav className="student-navbar">
      <Link to="/student/dashboard" className="student-navbar-brand">
        🏛️ <span>Smart College Management System</span>
      </Link>
      <div className="student-navbar-user">
        <span className="student-user-name">Welcome, <strong>{displayName}</strong></span>
        <span className="student-role-badge">STUDENT</span>
        <button onClick={handleLogout} className="student-logout-btn">
          🚪 Logout
        </button>
      </div>
    </nav>
  );
};

export default StudentNavbar;
