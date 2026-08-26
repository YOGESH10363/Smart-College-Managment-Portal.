import React, { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';

const ExamNavbar = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  if (!user) return null;

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="exam-navbar">
      <Link to="/exam-dept/dashboard" className="exam-navbar-brand">
        🏛️ <span>Smart College Management System</span>
      </Link>
      <div className="exam-navbar-user">
        <span className="exam-user-name">Welcome, <strong>{user?.name || 'Exam Controller'}</strong></span>
        <span className="exam-role-badge">EXAM CONTROLLER</span>
        <button onClick={handleLogout} className="exam-logout-btn">
          🚪 Logout
        </button>
      </div>
    </nav>
  );
};

export default ExamNavbar;
