import React from 'react';
import { Link } from 'react-router-dom';

const LibrarianPageHeader = ({ icon = '📚', title, subtitle, extraAction, hideBackBtn = false }) => {
  return (
    <div className="librarian-page-header">
      <div className="librarian-header-info">
        <h1 className="librarian-page-title">
          <span className="librarian-header-icon">{icon}</span>
          {title}
        </h1>
        {subtitle && <p className="librarian-page-subtitle">{subtitle}</p>}
      </div>

      <div className="librarian-header-actions" style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
        {extraAction}
        {!hideBackBtn && (
          <Link to="/librarian/dashboard" className="librarian-back-btn">
            ← Back to Library Dashboard
          </Link>
        )}
      </div>
    </div>
  );
};

export default LibrarianPageHeader;
