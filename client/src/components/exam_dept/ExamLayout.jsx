import React from 'react';
import ExamNavbar from './ExamNavbar';

const ExamLayout = ({ children }) => {
  return (
    <div className="exam-portal-wrapper">
      <ExamNavbar />
      <div className="exam-container">
        {children}
      </div>
    </div>
  );
};

export default ExamLayout;
