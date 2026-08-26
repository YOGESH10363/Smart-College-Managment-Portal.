import React from 'react';
import StudentNavbar from './StudentNavbar';

/**
 * Reusable StudentLayout Wrapper Component (Step 4 & 13)
 * Guarantees a consistent background gradient, navbar, and container layout across ALL Student pages.
 */
const StudentLayout = ({ children }) => {
  return (
    <div className="student-portal-wrapper">
      <StudentNavbar />
      <div className="student-container">
        {children}
      </div>
    </div>
  );
};

export default StudentLayout;
