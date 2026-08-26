import React, { useState } from 'react';
import LibrarianLayout from '../../components/librarian/LibrarianLayout';
import LibrarianPageHeader from '../../components/librarian/LibrarianPageHeader';
import LibrarianCard from '../../components/librarian/LibrarianCard';
import api from '../../services/api';

const IssueBook = () => {
  const [rollNo, setRollNo] = useState('IT-101');
  const [bookTitle, setBookTitle] = useState('');
  const [message, setMessage] = useState({ type: '', text: '' });

  const handleIssue = async (e) => {
    e.preventDefault();
    setMessage({ type: '', text: '' });

    if (!rollNo || !bookTitle) {
      setMessage({ type: 'danger', text: 'Roll No and Book Title are required.' });
      return;
    }

    try {
      await api.post('/library/issue', {
        rollNo,
        bookTitle,
        dueDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
      });

      setMessage({ type: 'success', text: `Book "${bookTitle}" issued successfully to Student Roll No ${rollNo}! Due in 14 days.` });
      setBookTitle('');
    } catch (err) {
      setMessage({ type: 'danger', text: err.response?.data?.message || 'Error issuing book.' });
    }
  };

  return (
    <LibrarianLayout>
      <LibrarianPageHeader icon="📖" title="Issue Book Desk" subtitle="Issue catalog books to enrolled students & automatically update available copy stock" />

      {message.text && (
        <div className={`librarian-badge ${message.type === 'success' ? 'librarian-badge-success' : 'librarian-badge-danger'}`} style={{ width: '100%', padding: '12px', marginBottom: '20px', fontSize: '0.88rem' }}>
          {message.type === 'success' ? '✅' : '⚠️'} {message.text}
        </div>
      )}

      <LibrarianCard title="📖 Issue Library Book" style={{ maxWidth: '600px', margin: '0 auto 30px' }}>
        <form onSubmit={handleIssue}>
          <div className="librarian-form-group">
            <label className="librarian-label">Student Roll Number *</label>
            <input type="text" className="librarian-input" placeholder="e.g. IT-101" value={rollNo} onChange={(e) => setRollNo(e.target.value)} required />
          </div>

          <div className="librarian-form-group">
            <label className="librarian-label">Book Title or ISBN Code *</label>
            <input type="text" className="librarian-input" placeholder="e.g. Advanced Web Development" value={bookTitle} onChange={(e) => setBookTitle(e.target.value)} required />
          </div>

          <div className="librarian-form-group">
            <label className="librarian-label">Due Date (14 Days Standard Limit)</label>
            <input type="text" className="librarian-input" value={new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]} disabled />
          </div>

          <button type="submit" className="librarian-btn librarian-btn-primary" style={{ marginTop: '10px' }}>
            📖 Confirm & Issue Book
          </button>
        </form>
      </LibrarianCard>
    </LibrarianLayout>
  );
};

export default IssueBook;
