import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../../context/AuthContext';
import StudentLayout from '../../components/student/StudentLayout';
import StudentPageHeader from '../../components/StudentPageHeader';
import StudentCard from '../../components/student/StudentCard';
import api from '../../services/api';
import Loading from '../../components/Loading';

const Results = () => {
  const { user } = useContext(AuthContext);
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchResults();
  }, [user]);

  const fetchResults = async () => {
    try {
      const rollNoParam = user?.rollNo || 'IT-101';
      const res = await api.get(`/results/student/${rollNoParam}`);
      setResults(res.data || []);
      setLoading(false);
    } catch (err) {
      console.error('Error fetching student results:', err);
      setLoading(false);
    }
  };

  return (
    <StudentLayout>
      <StudentPageHeader
        icon="📈"
        title="Examination Results"
        subtitle="View published internal & semester marksheets"
      />

      <StudentCard title={`📋 Marksheets & Grades (${results.length} Published)`}>
        {loading ? (
          <Loading message="Loading published marksheets..." />
        ) : (
          <div className="student-table-responsive">
            <table className="student-table">
              <thead>
                <tr>
                  <th>Subject</th>
                  <th>Exam Type</th>
                  <th>Obtained Marks</th>
                  <th>Total Marks</th>
                  <th>Percentage</th>
                  <th>Grade</th>
                  <th>Marksheet Document</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {results.length > 0 ? (
                  results.map((r) => (
                    <tr key={r._id}>
                      <td><strong>{r.subject}</strong></td>
                      <td>{r.examType}</td>
                      <td><strong>{r.marks}</strong></td>
                      <td>{r.totalMarks}</td>
                      <td>{r.percentage}%</td>
                      <td><span className="student-badge student-badge-purple">{r.grade}</span></td>
                      <td>
                        {r.fileUrl ? (
                          <div style={{ display: 'flex', gap: '6px' }}>
                            <a href={`http://localhost:5000${r.fileUrl}`} target="_blank" rel="noopener noreferrer" className="student-btn student-btn-secondary student-btn-sm">
                              👁️ View PDF
                            </a>
                            <a href={`http://localhost:5000${r.fileUrl}?download=true`} className="student-btn student-btn-primary student-btn-sm">
                              💾 Download
                            </a>
                          </div>
                        ) : (
                          <span style={{ color: '#64748b', fontSize: '0.82rem' }}>Digital Record</span>
                        )}
                      </td>
                      <td>
                        <span className={`student-badge ${r.status === 'Published' ? 'student-badge-success' : 'student-badge-info'}`}>
                          {r.status}
                        </span>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="8" style={{ textAlign: 'center', padding: '30px' }}>
                      <div className="student-empty-box">
                        <span className="student-empty-icon">📈</span>
                        <p className="student-empty-text">No published marksheets available yet for Roll No ({user?.rollNo || 'N/A'}).</p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </StudentCard>
    </StudentLayout>
  );
};

export default Results;
