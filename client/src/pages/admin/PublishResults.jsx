import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import Loading from '../../components/Loading';

const PublishResults = () => {
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetchResults();
  }, []);

  const fetchResults = async () => {
    try {
      const res = await api.get('/results');
      setResults(res.data);
      setLoading(false);
    } catch (err) {
      console.error('Error loading results:', err);
      setLoading(false);
    }
  };

  const handlePublishAll = () => {
    setMessage('All semester exam results published to student portal!');
    setTimeout(() => setMessage(''), 4000);
  };

  return (
    <div className="page-container">
      <Link to="/admin/dashboard" className="back-btn">⬅️ Back to Dashboard</Link>

      <div className="form-box">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
          <h2 className="box-title" style={{ borderBottom: 'none', margin: 0 }}>
            📊 Semester Result Publishing Portal
          </h2>
          <button
            onClick={handlePublishAll}
            style={{ width: 'auto', background: '#ffd700', color: 'black', fontWeight: 'bold' }}
          >
            ✨ Publish All Results
          </button>
        </div>

        {message && <div className="alert alert-success" style={{ marginTop: '15px' }}>{message}</div>}

        {loading ? (
          <Loading message="Loading results from MongoDB..." />
        ) : (
          <div className="table-responsive" style={{ marginTop: '20px' }}>
            <table>
              <thead>
                <tr>
                  <th>Roll No</th>
                  <th>Student Name</th>
                  <th>Subject</th>
                  <th>Exam Type</th>
                  <th>Marks</th>
                  <th>Percentage</th>
                  <th>Result</th>
                  <th>Publish Status</th>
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
                      <td>{r.marks} / {r.totalMarks}</td>
                      <td>{r.percentage}%</td>
                      <td>
                        <span className={`badge ${r.status === 'Pass' ? 'badge-pass' : 'badge-fail'}`}>
                          {r.status}
                        </span>
                      </td>
                      <td>
                        <span className="badge badge-info">Published</span>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="8" style={{ textAlign: 'center', padding: '20px' }}>
                      No exam results submitted yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default PublishResults;
