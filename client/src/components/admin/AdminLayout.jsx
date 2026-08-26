import React from 'react';
import AdminNavbar from './AdminNavbar';

const AdminLayout = ({ children }) => {
  return (
    <div className="admin-portal-wrapper">
      <AdminNavbar />
      <div className="admin-container">
        {children}
      </div>
    </div>
  );
};

export default AdminLayout;
