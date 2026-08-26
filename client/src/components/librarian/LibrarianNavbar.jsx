import React, { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';

const LibrarianNavbar = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  if (!user) return null;

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="librarian-navbar">
      <Link to="/librarian/dashboard" className="librarian-navbar-brand">
        🏛️ <span>Smart College Management System</span>
      </Link>
      <div className="librarian-navbar-user">
        <span className="librarian-user-name">Welcome, <strong>{user?.name || 'Chief Librarian'}</strong></span>
        <span className="librarian-role-badge">CHIEF LIBRARIAN</span>
        <button onClick={handleLogout} className="librarian-logout-btn">
          🚪 Logout
        </button>
      </div>
    </nav>
  );
};

export default LibrarianNavbar;
