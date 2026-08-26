import React from 'react';
import { Link } from 'react-router-dom';

const AdminPageHeader = ({ icon = '🏛️', title, subtitle, extraAction, hideBackBtn = false }) => {
  return (
    <div className="admin-page-header">
      <div className="admin-header-info">
        <h1 className="admin-page-title">
          <span className="admin-header-icon">{icon}</span>
          {title}
        </h1>
        {subtitle && <p className="admin-page-subtitle">{subtitle}</p>}
      </div>

      <div className="admin-header-actions" style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
        {extraAction}
        {!hideBackBtn && (
          <Link to="/admin/dashboard" className="admin-back-btn">
            ← Back to Admin Dashboard
          </Link>
        )}
      </div>
    </div>
  );
};

export default AdminPageHeader;
