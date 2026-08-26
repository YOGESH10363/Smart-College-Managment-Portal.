import React from 'react';
import { Link } from 'react-router-dom';

/**
 * Reusable TeacherPageHeader Component (Step 6)
 * Renders consistent header shell with page icon, title, description, and 'Back to Teacher Dashboard' CTA.
 */
const TeacherPageHeader = ({ icon = '👩‍🏫', title, subtitle, extraAction, hideBackBtn = false }) => {
  return (
    <div className="teacher-page-header">
      <div className="teacher-header-info">
        <h1 className="teacher-page-title">
          <span className="teacher-header-icon">{icon}</span>
          {title}
        </h1>
        {subtitle && <p className="teacher-page-subtitle">{subtitle}</p>}
      </div>

      <div className="teacher-header-actions" style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
        {extraAction}
        {!hideBackBtn && (
          <Link to="/teacher/dashboard" className="teacher-back-btn">
            ← Back to Teacher Dashboard
          </Link>
        )}
      </div>
    </div>
  );
};

export default TeacherPageHeader;
