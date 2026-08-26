import React from 'react';

const OfficeCard = ({ title, extraHeader, children, className = '', style = {} }) => {
  return (
    <div className={`office-card ${className}`} style={style}>
      {title && (
        <h2 className="office-card-title">
          <span>{title}</span>
          {extraHeader && <div>{extraHeader}</div>}
        </h2>
      )}
      {children}
    </div>
  );
};

export default OfficeCard;
