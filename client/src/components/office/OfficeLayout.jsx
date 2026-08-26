import React from 'react';
import OfficeNavbar from './OfficeNavbar';

const OfficeLayout = ({ children }) => {
  return (
    <div className="office-portal-wrapper">
      <OfficeNavbar />
      <div className="office-container">
        {children}
      </div>
    </div>
  );
};

export default OfficeLayout;
