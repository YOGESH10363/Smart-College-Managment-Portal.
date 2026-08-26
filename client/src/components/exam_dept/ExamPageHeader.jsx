import React from 'react';
import { Link } from 'react-router-dom';

const ExamPageHeader = ({ icon = '📊', title, subtitle, extraAction, hideBackBtn = false }) => {
  return (
    <div className="exam-page-header">
      <div className="exam-header-info">
        <h1 className="exam-page-title">
          <span className="exam-header-icon">{icon}</span>
          {title}
        </h1>
        {subtitle && <p className="exam-page-subtitle">{subtitle}</p>}
      </div>

      <div className="exam-header-actions" style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
        {extraAction}
        {!hideBackBtn && (
          <Link to="/exam-dept/dashboard" className="exam-back-btn">
            ← Back to Exam Dashboard
          </Link>
        )}
      </div>
    </div>
  );
};

export default ExamPageHeader;
