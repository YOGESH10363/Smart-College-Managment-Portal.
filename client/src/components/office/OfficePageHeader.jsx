import React from 'react';
import { Link } from 'react-router-dom';

const OfficePageHeader = ({ icon = '🏢', title, subtitle, extraAction, hideBackBtn = false }) => {
  return (
    <div className="office-page-header">
      <div className="office-header-info">
        <h1 className="office-page-title">
          <span className="office-header-icon">{icon}</span>
          {title}
        </h1>
        {subtitle && <p className="office-page-subtitle">{subtitle}</p>}
      </div>

      <div className="office-header-actions" style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
        {extraAction}
        {!hideBackBtn && (
          <Link to="/office/dashboard" className="office-back-btn">
            ← Back to Office Dashboard
          </Link>
        )}
      </div>
    </div>
  );
};

export default OfficePageHeader;
