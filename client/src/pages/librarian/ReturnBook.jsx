import React, { useState } from 'react';
import LibrarianLayout from '../../components/librarian/LibrarianLayout';
import LibrarianPageHeader from '../../components/librarian/LibrarianPageHeader';
import LibrarianCard from '../../components/librarian/LibrarianCard';
import api from '../../services/api';

const ReturnBook = () => {
  const [rollNo, setRollNo] = useState('IT-101');
  const [bookTitle, setBookTitle] = useState('');
  const [message, setMessage] = useState({ type: '', text: '' });

  const handleReturn = async (e) => {
    e.preventDefault();
    setMessage({ type: '', text: '' });

    if (!rollNo || !bookTitle) {
      setMessage({ type: 'danger', text: 'Roll No and Book Title are required.' });
      return;
    }

    try {
      await api.put('/library/return', { rollNo, bookTitle });
      setMessage({ type: 'success', text: `Book "${bookTitle}" returned successfully! Available stock incremented.` });
      setBookTitle('');
    } catch (err) {
      setMessage({ type: 'danger', text: err.response?.data?.message || 'Error processing book return.' });
    }
  };

  return (
    <LibrarianLayout>
      <LibrarianPageHeader icon="🔄" title="Return & Renew Desk" subtitle="Process book returns, extend due dates & increment available stock count" />

      {message.text && (
        <div className={`librarian-badge ${message.type === 'success' ? 'librarian-badge-success' : 'librarian-badge-danger'}`} style={{ width: '100%', padding: '12px', marginBottom: '20px', fontSize: '0.88rem' }}>
          {message.type === 'success' ? '✅' : '⚠️'} {message.text}
        </div>
      )}

      <LibrarianCard title="🔄 Process Book Return" style={{ maxWidth: '600px', margin: '0 auto 30px' }}>
        <form onSubmit={handleReturn}>
          <div className="librarian-form-group">
            <label className="librarian-label">Student Roll Number *</label>
            <input type="text" className="librarian-input" placeholder="e.g. IT-101" value={rollNo} onChange={(e) => setRollNo(e.target.value)} required />
          </div>

          <div className="librarian-form-group">
            <label className="librarian-label">Book Title or ISBN Code *</label>
            <input type="text" className="librarian-input" placeholder="e.g. Advanced Web Development" value={bookTitle} onChange={(e) => setBookTitle(e.target.value)} required />
          </div>

          <button type="submit" className="librarian-btn librarian-btn-primary" style={{ marginTop: '10px' }}>
            🔄 Confirm Book Return & Increment Stock
          </button>
        </form>
      </LibrarianCard>
    </LibrarianLayout>
  );
};

export default ReturnBook;
