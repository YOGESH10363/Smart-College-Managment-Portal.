import React, { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';

const OfficeNavbar = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  if (!user) return null;

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="office-navbar">
      <Link to="/office/dashboard" className="office-navbar-brand">
        🏛️ <span>Smart College Management System</span>
      </Link>
      <div className="office-navbar-user">
        <span className="office-user-name">Welcome, <strong>{user?.name || 'Office Staff'}</strong></span>
        <span className="office-role-badge">OFFICE STAFF</span>
        <button onClick={handleLogout} className="office-logout-btn">
          🚪 Logout
        </button>
      </div>
    </nav>
  );
};

export default OfficeNavbar;
