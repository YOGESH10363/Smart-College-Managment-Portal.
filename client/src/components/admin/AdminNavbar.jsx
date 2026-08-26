import React, { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';

const AdminNavbar = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  if (!user) return null;

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="admin-navbar">
      <Link to="/admin/dashboard" className="admin-navbar-brand">
        🏛️ <span>Smart College Management System</span>
      </Link>
      <div className="admin-navbar-user">
        <span className="admin-user-name">Welcome, <strong>{user?.name || 'Administrator'}</strong></span>
        <span className="admin-role-badge">EXECUTIVE ADMIN</span>
        <button onClick={handleLogout} className="admin-logout-btn">
          🚪 Logout
        </button>
      </div>
    </nav>
  );
};

export default AdminNavbar;
