import React from 'react';
import TeacherNavbar from './TeacherNavbar';

/**
 * Reusable TeacherLayout Component (Step 4)
 * Guarantees consistent background gradient, navbar, and container layout across ALL Teacher pages.
 */
const TeacherLayout = ({ children }) => {
  return (
    <div className="teacher-portal-wrapper">
      <TeacherNavbar />
      <div className="teacher-container">
        {children}
      </div>
    </div>
  );
};

export default TeacherLayout;
