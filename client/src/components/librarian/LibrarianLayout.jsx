import React from 'react';
import LibrarianNavbar from './LibrarianNavbar';

const LibrarianLayout = ({ children }) => {
  return (
    <div className="librarian-portal-wrapper">
      <LibrarianNavbar />
      <div className="librarian-container">
        {children}
      </div>
    </div>
  );
};

export default LibrarianLayout;
