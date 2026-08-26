import React, { useState, useEffect } from 'react';
import AdminLayout from '../../components/admin/AdminLayout';
import AdminPageHeader from '../../components/admin/AdminPageHeader';
import AdminCard from '../../components/admin/AdminCard';
import api from '../../services/api';
import Loading from '../../components/Loading';

const AdminResults = () => {
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchResults();
  }, []);

  const fetchResults = async () => {
    try {
      const res = await api.get('/results');
      setResults(res.data || []);
      setLoading(false);
    } catch (err) {
      console.error('Error fetching results:', err);
      setLoading(false);
    }
  };

  return (
    <AdminLayout>
      <AdminPageHeader icon="📈" title="Examination Results Overview" subtitle="Executive oversight of published & under-review examination marksheets" />

      <AdminCard title={`📋 Result Records (${results.length})`}>
        {loading ? (
          <Loading message="Loading result records..." />
        ) : (
          <div className="admin-table-responsive">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Roll No</th>
                  <th>Student Name</th>
                  <th>Subject</th>
                  <th>Exam Type</th>
                  <th>Marks</th>
                  <th>Grade</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {results.length > 0 ? (
                  results.map((r) => (
                    <tr key={r._id}>
                      <td><strong>{r.rollNo}</strong></td>
                      <td>{r.studentName}</td>
                      <td>{r.subject}</td>
                      <td>{r.examType}</td>
                      <td><strong>{r.marks}/{r.totalMarks}</strong> ({r.percentage}%)</td>
                      <td><span className="admin-badge admin-badge-purple">{r.grade}</span></td>
                      <td>
                        <span className={`admin-badge ${r.status === 'Published' ? 'admin-badge-success' : 'admin-badge-warning'}`}>
                          {r.status}
                        </span>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="7" style={{ textAlign: 'center', padding: '30px' }}>No results recorded.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </AdminCard>
    </AdminLayout>
  );
};

export default AdminResults;
