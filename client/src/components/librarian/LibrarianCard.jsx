import React from 'react';

const LibrarianCard = ({ title, extraHeader, children, className = '', style = {} }) => {
  return (
    <div className={`librarian-card ${className}`} style={style}>
      {title && (
        <h2 className="librarian-card-title">
          <span>{title}</span>
          {extraHeader && <div>{extraHeader}</div>}
        </h2>
      )}
      {children}
    </div>
  );
};

export default LibrarianCard;
