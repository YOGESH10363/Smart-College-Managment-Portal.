import React from 'react';

const ErrorMessage = ({ message }) => {
  if (!message) return null;
  return (
    <div className="alert alert-danger" style={{ textAlign: 'center', margin: '15px 0' }}>
      ⚠️ {message}
    </div>
  );
};

export default ErrorMessage;
