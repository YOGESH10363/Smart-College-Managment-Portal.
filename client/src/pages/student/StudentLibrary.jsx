import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../../context/AuthContext';
import StudentLayout from '../../components/student/StudentLayout';
import StudentPageHeader from '../../components/StudentPageHeader';
import StudentCard from '../../components/student/StudentCard';
import api from '../../services/api';
import Loading from '../../components/Loading';

const StudentLibrary = () => {
  const { user } = useContext(AuthContext);
  const [issuedBooks, setIssuedBooks] = useState([]);
  const [catalog, setCatalog] = useState([]);
  const [loading, setLoading] = useState(true);

  // Pagination & Filter States
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalBooks, setTotalBooks] = useState(0);
  const [search, setSearch] = useState('');
  const [selectedDept, setSelectedDept] = useState('All');

  const departments = [
    'All',
    'Information Technology',
    'Computer Science',
    'Computer Applications',
    'Artificial Intelligence',
    'Data Science',
    'Cyber Security',
    'Networking',
    'Database Systems',
    'Mathematics',
    'Physics',
    'Chemistry',
    'Microbiology',
    'Biotechnology',
    'Botany',
    'Zoology',
    'Environmental Science',
    'Commerce',
    'Accounting',
    'Economics',
    'Management',
    'Business Administration',
    'Statistics',
    'English',
    'Marathi',
    'Hindi',
    'Communication Skills',
    'Competitive Examination',
    'General Knowledge',
    'Research Methodology'
  ];

  useEffect(() => {
    fetchIssuedBooks();
  }, [user]);

  useEffect(() => {
    fetchCatalog();
  }, [page, search, selectedDept]);

  const fetchIssuedBooks = async () => {
    try {
      const rollNoParam = user?.rollNo || 'IT-101';
      const res = await api.get(`/library/student/${rollNoParam}`);
      setIssuedBooks(res.data || []);
    } catch (err) {
      console.error('Error loading issued books:', err);
    }
  };

  const fetchCatalog = async () => {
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
        setCatalog(res.data.books || []);
        setTotalPages(res.data.totalPages || 1);
        setTotalBooks(res.data.total || 0);
      }
      setLoading(false);
    } catch (err) {
      console.error('Error loading catalog:', err);
      setLoading(false);
    }
  };

  return (
    <StudentLayout>
      <StudentPageHeader
        icon="📚"
        title="Library Portal & Catalog Search"
        subtitle="Search catalog, check available copies & borrowed book due dates"
      />

      {/* Currently Issued Books Section */}
      <StudentCard title={`📖 Currently Borrowed Books (${issuedBooks.length})`}>
        <div className="student-table-responsive">
          <table className="student-table">
            <thead>
              <tr>
                <th>Book Title</th>
                <th>Issue Date</th>
                <th>Due Date</th>
                <th>Renewals</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {issuedBooks.length > 0 ? (
                issuedBooks.map((b) => (
                  <tr key={b._id}>
                    <td><strong>{b.bookTitle}</strong></td>
                    <td>{b.issueDate}</td>
                    <td><strong>{b.dueDate}</strong></td>
                    <td>{b.renewalCount} Times</td>
                    <td>
                      <span className={`student-badge ${b.status === 'Issued' ? 'student-badge-success' : 'student-badge-danger'}`}>
                        {b.status}
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" style={{ textAlign: 'center', padding: '25px' }}>
                    <div className="student-empty-box">
                      <span className="student-empty-icon">📚</span>
                      <p className="student-empty-text">No books currently borrowed under your account ({user?.rollNo || 'N/A'}).</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </StudentCard>

      {/* Catalog Search & Department Filter */}
      <StudentCard title={`🔍 College Book Catalog (${totalBooks} Available Books)`}>
        <div className="student-grid-2" style={{ marginBottom: '20px' }}>
          <div className="student-form-group" style={{ margin: 0 }}>
            <label className="student-label">Search Books</label>
            <input
              type="text"
              className="student-input"
              placeholder="Search title, author, ISBN, subject, publisher..."
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            />
          </div>

          <div className="student-form-group" style={{ margin: 0 }}>
            <label className="student-label">Department Category</label>
            <select
              className="student-select"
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
          <Loading message="Loading catalog..." />
        ) : (
          <>
            <div className="student-table-responsive">
              <table className="student-table">
                <thead>
                  <tr>
                    <th>Book ID / ISBN</th>
                    <th>Title</th>
                    <th>Author</th>
                    <th>Department</th>
                    <th>Shelf</th>
                    <th>Availability</th>
                  </tr>
                </thead>
                <tbody>
                  {catalog.length > 0 ? (
                    catalog.map((b) => {
                      const avail = b.availableQuantity ?? b.quantity ?? 5;
                      const isAvail = avail > 2;
                      const isLimited = avail > 0 && avail <= 2;

                      return (
                        <tr key={b._id}>
                          <td>
                            <strong>{b.bookId}</strong>
                            <small style={{ display: 'block', color: '#64748b' }}>{b.isbn}</small>
                          </td>
                          <td><strong>{b.title}</strong></td>
                          <td>{b.author}</td>
                          <td><span className="student-badge student-badge-purple">{b.department}</span></td>
                          <td>{b.shelfNumber || b.shelf || 'A-101'}</td>
                          <td>
                            <span className={`student-badge ${isAvail ? 'student-badge-success' : isLimited ? 'student-badge-warning' : 'student-badge-danger'}`}>
                              {isAvail ? `Available (${avail} copies)` : isLimited ? `Limited Stock (${avail} copy)` : 'Out of Stock'}
                            </span>
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td colSpan="6" style={{ textAlign: 'center', padding: '30px' }}>
                        <div className="student-empty-box">
                          <span className="student-empty-icon">🔍</span>
                          <p className="student-empty-text">No catalog books match your search term "{search}".</p>
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination Controls */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '20px', background: '#faf5ff', padding: '14px 20px', borderRadius: '12px', border: '1px solid #e9d5ff' }}>
              <div style={{ color: '#475569', fontSize: '0.88rem', fontWeight: 600 }}>
                Showing Page <strong style={{ color: '#7e22ce' }}>{page}</strong> of <strong>{totalPages}</strong> ({totalBooks} total books)
              </div>
              <div style={{ display: 'flex', gap: '10px' }}>
                <button
                  disabled={page <= 1}
                  onClick={() => setPage(page - 1)}
                  className="student-btn student-btn-secondary student-btn-sm"
                  style={{ opacity: page <= 1 ? 0.5 : 1 }}
                >
                  ⬅️ Previous
                </button>
                <button
                  disabled={page >= totalPages}
                  onClick={() => setPage(page + 1)}
                  className="student-btn student-btn-primary student-btn-sm"
                  style={{ opacity: page >= totalPages ? 0.5 : 1 }}
                >
                  Next ➡️
                </button>
              </div>
            </div>
          </>
        )}
      </StudentCard>
    </StudentLayout>
  );
};

export default StudentLibrary;
