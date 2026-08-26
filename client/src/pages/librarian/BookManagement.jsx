import React, { useState, useEffect } from 'react';
import LibrarianLayout from '../../components/librarian/LibrarianLayout';
import LibrarianPageHeader from '../../components/librarian/LibrarianPageHeader';
import LibrarianCard from '../../components/librarian/LibrarianCard';
import api from '../../services/api';
import Loading from '../../components/Loading';

const BookManagement = () => {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);

  // Pagination & Filters
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalBooks, setTotalBooks] = useState(0);
  const [search, setSearch] = useState('');
  const [selectedDept, setSelectedDept] = useState('All');

  // Form State
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingBook, setEditingBook] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    author: '',
    isbn: '',
    department: 'Information Technology',
    shelfNumber: 'A-101',
    quantity: '5'
  });
  const [message, setMessage] = useState({ type: '', text: '' });

  const departments = [
    'All', 'Information Technology', 'Computer Science', 'Computer Applications',
    'Artificial Intelligence', 'Data Science', 'Physics', 'Chemistry', 'Microbiology',
    'Commerce', 'Economics', 'Mathematics', 'General Knowledge'
  ];

  useEffect(() => {
    fetchBooks();
  }, [page, search, selectedDept]);

  const fetchBooks = async () => {
    try {
      setLoading(true);
      const queryParams = new URLSearchParams({
        page,
        limit: 20,
        search,
        department: selectedDept
      }).toString();

      const res = await api.get(`/books?${queryParams}`);
      if (res.data) {
        setBooks(res.data.books || []);
        setTotalPages(res.data.totalPages || 1);
        setTotalBooks(res.data.total || 0);
      }
      setLoading(false);
    } catch (err) {
      console.error('Error fetching book catalog:', err);
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSaveBook = async (e) => {
    e.preventDefault();
    setMessage({ type: '', text: '' });

    if (!formData.title || !formData.author || !formData.isbn) {
      setMessage({ type: 'danger', text: 'Title, Author, and ISBN are required.' });
      return;
    }

    try {
      if (editingBook) {
        await api.put(`/books/${editingBook._id}`, formData);
        setMessage({ type: 'success', text: `Book "${formData.title}" updated successfully!` });
      } else {
        await api.post('/books', formData);
        setMessage({ type: 'success', text: `Book "${formData.title}" added to library catalog!` });
      }
      resetForm();
      fetchBooks();
    } catch (err) {
      setMessage({ type: 'danger', text: err.response?.data?.message || 'Error saving book.' });
    }
  };

  const startEdit = (book) => {
    setEditingBook(book);
    setFormData({
      title: book.title,
      author: book.author,
      isbn: book.isbn,
      department: book.department || 'Information Technology',
      shelfNumber: book.shelfNumber || 'A-101',
      quantity: String(book.quantity || 5)
    });
    setShowAddForm(true);
  };

  const resetForm = () => {
    setFormData({
      title: '',
      author: '',
      isbn: '',
      department: 'Information Technology',
      shelfNumber: 'A-101',
      quantity: '5'
    });
    setEditingBook(null);
    setShowAddForm(false);
  };

  return (
    <LibrarianLayout>
      <LibrarianPageHeader
        icon="📚"
        title="1000+ Library Book Catalog"
        subtitle="Search, add, edit & manage library book stock across 30 departments"
        extraAction={
          <button
            onClick={() => { resetForm(); setShowAddForm(!showAddForm); }}
            className={`librarian-btn ${showAddForm ? 'librarian-btn-secondary' : 'librarian-btn-success'}`}
          >
            {showAddForm ? '❌ Close Form' : '➕ Add New Book'}
          </button>
        }
      />

      {message.text && (
        <div className={`librarian-badge ${message.type === 'success' ? 'librarian-badge-success' : 'librarian-badge-danger'}`} style={{ width: '100%', padding: '12px', marginBottom: '20px', fontSize: '0.88rem' }}>
          {message.type === 'success' ? '✅' : '⚠️'} {message.text}
        </div>
      )}

      {/* Add / Edit Book Form */}
      {showAddForm && (
        <LibrarianCard title={editingBook ? `✏️ Edit Book: ${editingBook.title}` : '➕ Add New Book to Catalog'} style={{ borderTop: '4px solid #d97706' }}>
          <form onSubmit={handleSaveBook}>
            <div className="librarian-grid-2">
              <div className="librarian-form-group">
                <label className="librarian-label">Book Title *</label>
                <input type="text" className="librarian-input" name="title" placeholder="e.g. Master MERN Stack Development" value={formData.title} onChange={handleInputChange} required />
              </div>
              <div className="librarian-form-group">
                <label className="librarian-label">Author Name *</label>
                <input type="text" className="librarian-input" name="author" placeholder="e.g. Dr. K. R. Sharma" value={formData.author} onChange={handleInputChange} required />
              </div>
            </div>

            <div className="librarian-grid-3">
              <div className="librarian-form-group">
                <label className="librarian-label">ISBN Code *</label>
                <input type="text" className="librarian-input" name="isbn" placeholder="978-0-123456-47-2" value={formData.isbn} onChange={handleInputChange} required />
              </div>
              <div className="librarian-form-group">
                <label className="librarian-label">Department Category</label>
                <select name="department" className="librarian-select" value={formData.department} onChange={handleInputChange}>
                  {departments.filter(d => d !== 'All').map((dept, idx) => (
                    <option key={idx} value={dept}>{dept}</option>
                  ))}
                </select>
              </div>
              <div className="librarian-form-group">
                <label className="librarian-label">Stock Quantity</label>
                <input type="number" className="librarian-input" name="quantity" value={formData.quantity} onChange={handleInputChange} min="1" required />
              </div>
            </div>

            <div style={{ display: 'flex', gap: '10px', marginTop: '15px' }}>
              <button type="submit" className="librarian-btn librarian-btn-primary">
                {editingBook ? 'Update Book Record' : 'Save Book to Catalog'}
              </button>
              <button type="button" className="librarian-btn librarian-btn-secondary" onClick={resetForm}>
                Cancel
              </button>
            </div>
          </form>
        </LibrarianCard>
      )}

      {/* Catalog Search & Table */}
      <LibrarianCard title={`📖 Book Stock Catalog (${totalBooks} Total Books)`}>
        <div className="librarian-grid-2" style={{ marginBottom: '20px' }}>
          <div className="librarian-form-group" style={{ margin: 0 }}>
            <label className="librarian-label">Search Book Title, Author, ISBN</label>
            <input
              type="text"
              className="librarian-input"
              placeholder="🔍 Type keywords..."
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            />
          </div>

          <div className="librarian-form-group" style={{ margin: 0 }}>
            <label className="librarian-label">Department Category</label>
            <select
              className="librarian-select"
              value={selectedDept}
              onChange={(e) => { setSelectedDept(e.target.value); setPage(1); }}
            >
              {departments.map((dept, idx) => (
                <option key={idx} value={dept}>{dept === 'All' ? '🌐 All Departments' : dept}</option>
              ))}
            </select>
          </div>
        </div>

        {loading ? (
          <Loading message="Loading library catalog..." />
        ) : (
          <>
            <div className="librarian-table-responsive">
              <table className="librarian-table">
                <thead>
                  <tr>
                    <th>Book ID</th>
                    <th>Title & Author</th>
                    <th>ISBN Code</th>
                    <th>Department</th>
                    <th>Available / Total</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {books.length > 0 ? (
                    books.map((b) => {
                      const avail = b.availableQuantity ?? b.quantity ?? 5;
                      const total = b.quantity ?? 5;
                      return (
                        <tr key={b._id}>
                          <td><strong>{b.bookId}</strong></td>
                          <td>
                            <strong>{b.title}</strong>
                            <small style={{ display: 'block', color: '#64748b' }}>Author: {b.author}</small>
                          </td>
                          <td><code>{b.isbn}</code></td>
                          <td><span className="librarian-badge librarian-badge-info">{b.department}</span></td>
                          <td>
                            <span className={`librarian-badge ${avail > 0 ? 'librarian-badge-success' : 'librarian-badge-danger'}`}>
                              {avail} / {total} Copies Available
                            </span>
                          </td>
                          <td>
                            <button onClick={() => startEdit(b)} className="librarian-btn librarian-btn-secondary librarian-btn-sm">
                              ✏️ Edit Book
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td colSpan="6" style={{ textAlign: 'center', padding: '30px' }}>No books found matching search criteria.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination Controls */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '20px', background: '#fffbe8', padding: '14px 20px', borderRadius: '12px', border: '1px solid #fde68a' }}>
              <div style={{ color: '#475569', fontSize: '0.88rem', fontWeight: 600 }}>
                Page <strong style={{ color: '#d97706' }}>{page}</strong> of <strong>{totalPages}</strong> ({totalBooks} total books)
              </div>
              <div style={{ display: 'flex', gap: '10px' }}>
                <button disabled={page <= 1} onClick={() => setPage(page - 1)} className="librarian-btn librarian-btn-secondary librarian-btn-sm" style={{ opacity: page <= 1 ? 0.5 : 1 }}>
                  ⬅️ Previous
                </button>
                <button disabled={page >= totalPages} onClick={() => setPage(page + 1)} className="librarian-btn librarian-btn-primary librarian-btn-sm" style={{ opacity: page >= totalPages ? 0.5 : 1 }}>
                  Next ➡️
                </button>
              </div>
            </div>
          </>
        )}
      </LibrarianCard>
    </LibrarianLayout>
  );
};

export default BookManagement;
