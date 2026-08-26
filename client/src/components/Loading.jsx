import React from 'react';

const Loading = ({ message }) => {
  return (
    <div style={{ textAlign: 'center', padding: '40px', color: 'white' }}>
      <div style={{ fontSize: '2rem', marginBottom: '10px' }}>⏳</div>
      <p>{message || 'Loading data, please wait...'}</p>
    </div>
  );
};

export default Loading;
