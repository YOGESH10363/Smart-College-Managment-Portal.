import React from 'react';
import { Link } from 'react-router-dom';

/**
 * Reusable DashboardCard Component
 * Provides white high-contrast cards for Student, Teacher, Staff, and Admin dashboards.
 */
const DashboardCard = ({ title, description, icon, buttonText, route, badge, variant, onClick }) => {
  const cardClassName = `dash-card ${variant === 'logout' ? 'logout-card' : ''}`;

  return (
    <div className={cardClassName}>
      <div className="dash-card-content">
        <div className="dash-card-header">
          <h3>
            {icon && <span className="dash-card-icon">{icon}</span>}
            <span className="dash-card-title-text">{title}</span>
          </h3>
          {badge && <span className="badge badge-info">{badge}</span>}
        </div>
        <p className="dash-card-desc">{description}</p>
      </div>

      <div className="dash-card-action">
        {onClick ? (
          <button onClick={onClick} className="dash-card-btn">
            {buttonText || 'Open'} →
          </button>
        ) : (
          <Link to={route} className="dash-card-btn">
            {buttonText || 'Open'} →
          </Link>
        )}
      </div>
    </div>
  );
};

export default DashboardCard;
