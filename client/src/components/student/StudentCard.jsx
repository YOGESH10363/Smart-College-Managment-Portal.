import React from 'react';

/**
 * Reusable StudentCard Component (Step 7 & 13)
 * Provides solid white glass surface, visible title, proper spacing, and border-radius.
 */
const StudentCard = ({ title, extraHeader, children, className = '', style = {} }) => {
  return (
    <div className={`student-card ${className}`} style={style}>
      {title && (
        <h2 className="student-card-title">
          <span>{title}</span>
          {extraHeader && <div>{extraHeader}</div>}
        </h2>
      )}
      {children}
    </div>
  );
};

export default StudentCard;
