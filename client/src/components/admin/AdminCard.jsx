import React from 'react';

const AdminCard = ({ title, extraHeader, children, className = '', style = {} }) => {
  return (
    <div className={`admin-card ${className}`} style={style}>
      {title && (
        <h2 className="admin-card-title">
          <span>{title}</span>
          {extraHeader && <div>{extraHeader}</div>}
        </h2>
      )}
      {children}
    </div>
  );
};

export default AdminCard;
