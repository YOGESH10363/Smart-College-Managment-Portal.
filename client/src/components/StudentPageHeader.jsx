import React from 'react';
import { Link } from 'react-router-dom';

/**
 * Reusable StudentPageHeader Component (Step 6 & 13)
 * Renders consistent header shell with page icon, title, description, and 'Back to Student Dashboard' CTA.
 */
const StudentPageHeader = ({ icon = '🎓', title, subtitle, extraAction, hideBackBtn = false }) => {
  return (
    <div className="student-page-header">
      <div className="student-header-info">
        <h1 className="student-page-title">
          <span className="student-header-icon">{icon}</span>
          {title}
        </h1>
        {subtitle && <p className="student-page-subtitle">{subtitle}</p>}
      </div>

      <div className="student-header-actions" style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
        {extraAction}
        {!hideBackBtn && (
          <Link to="/student/dashboard" className="student-back-btn">
            ← Back to Student Dashboard
          </Link>
        )}
      </div>
    </div>
  );
};

export default StudentPageHeader;
