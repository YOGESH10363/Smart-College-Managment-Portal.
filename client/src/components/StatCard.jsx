import React from 'react';

const StatCard = ({ icon, label, number, color }) => {
  return (
    <div className="stat-card">
      <div className="stat-icon-wrapper" style={{
        background: `linear-gradient(135deg, ${color || '#7c3aed'}22 0%, ${color || '#7c3aed'}11 100%)`,
        borderColor: `${color || '#7c3aed'}44`
      }}>
        {icon}
      </div>
      <div className="stat-info">
        <h3 style={{ color: color || '#1e1b4b' }}>{number}</h3>
        <p>{label}</p>
      </div>
    </div>
  );
};

export default StatCard;
