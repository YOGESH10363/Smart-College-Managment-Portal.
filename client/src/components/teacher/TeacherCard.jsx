import React from 'react';

/**
 * Reusable TeacherCard Component
 * Surface card container with visible title, extra actions, proper spacing, and border radius.
 */
const TeacherCard = ({ title, extraHeader, children, className = '', style = {} }) => {
  return (
    <div className={`teacher-card ${className}`} style={style}>
      {title && (
        <h2 className="teacher-card-title">
          <span>{title}</span>
          {extraHeader && <div>{extraHeader}</div>}
        </h2>
      )}
      {children}
    </div>
  );
};

export default TeacherCard;
