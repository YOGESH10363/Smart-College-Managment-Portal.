import React from 'react';

const ExamCard = ({ title, extraHeader, children, className = '', style = {} }) => {
  return (
    <div className={`exam-card ${className}`} style={style}>
      {title && (
        <h2 className="exam-card-title">
          <span>{title}</span>
          {extraHeader && <div>{extraHeader}</div>}
        </h2>
      )}
      {children}
    </div>
  );
};

export default ExamCard;
