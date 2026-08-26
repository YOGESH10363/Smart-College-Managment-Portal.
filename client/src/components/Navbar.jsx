import React, { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

const Navbar = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  if (!user) return null;
  // All role portals use dedicated Navbars inside their respective Layout wrappers
  if (['student', 'teacher', 'admin', 'exam_department', 'office', 'librarian'].includes(user.role)) {
    return null;
  }

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const getHomeRoute = () => {
    if (user.role === 'admin') return '/admin/dashboard';
    if (user.role === 'teacher') return '/teacher/dashboard';
    if (user.role === 'librarian') return '/librarian/dashboard';
    if (user.role === 'office') return '/office/dashboard';
    if (user.role === 'exam_department') return '/exam-dept/dashboard';
    return '/student/dashboard';
  };

  return (
    <nav className="navbar">
      <Link to={getHomeRoute()} className="navbar-brand">
        🏛️ Smart College Management System
      </Link>
      <div className="navbar-user">
        <span>Welcome, <strong>{user.name}</strong></span>
        <span className="role-badge">{user.role}</span>
        <button onClick={handleLogout} className="btn-nav-logout">
          🚪 Logout
        </button>
      </div>
    </nav>
  );
};

export default Navbar;
