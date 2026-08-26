import React, { useState, useEffect } from 'react';
import ExamLayout from '../../components/exam_dept/ExamLayout';
import ExamPageHeader from '../../components/exam_dept/ExamPageHeader';
import ExamCard from '../../components/exam_dept/ExamCard';
import api from '../../services/api';
import Loading from '../../components/Loading';

const ResultReviewPublish = () => {
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState({ type: '', text: '' });

  useEffect(() => {
    fetchResults();
  }, []);

  const fetchResults = async () => {
    try {
      const res = await api.get('/results');
      setResults(res.data || []);
      setLoading(false);
    } catch (err) {
      console.error('Error fetching results queue:', err);
      setLoading(false);
    }
  };

  const handlePublish = async (id, studentName) => {
    try {
      await api.put(`/results/${id}/publish`);
      setMessage({ type: 'success', text: `Result for ${studentName} published successfully!` });
      fetchResults();
    } catch (err) {
      setMessage({ type: 'danger', text: 'Failed to publish result.' });
    }
  };

  return (
    <ExamLayout>
      <ExamPageHeader icon="📈" title="Result Review & Publishing Queue" subtitle="Review teacher-entered marks, verify marksheets & publish to student portals" />

      {message.text && (
        <div className={`exam-badge ${message.type === 'success' ? 'exam-badge-success' : 'exam-badge-danger'}`} style={{ width: '100%', padding: '12px', marginBottom: '20px', fontSize: '0.88rem' }}>
          {message.type === 'success' ? '✅' : '⚠️'} {message.text}
        </div>
      )}

      <ExamCard title={`📋 Marksheets Queue (${results.length})`}>
        {loading ? (
          <Loading message="Loading marksheets..." />
        ) : (
          <div className="exam-table-responsive">
            <table className="exam-table">
              <thead>
                <tr>
                  <th>Roll No</th>
                  <th>Student Name</th>
                  <th>Subject</th>
                  <th>Exam Type</th>
                  <th>Marks</th>
                  <th>Grade</th>
                  <th>Entered By</th>
                  <th>Status</th>
                  <th>Action</th>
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
                      <td><span className="exam-badge exam-badge-blue">{r.grade}</span></td>
                      <td>{r.enteredBy || 'Faculty'}</td>
                      <td>
                        <span className={`exam-badge ${r.status === 'Published' ? 'exam-badge-success' : 'exam-badge-warning'}`}>
                          {r.status}
                        </span>
                      </td>
                      <td>
                        {r.status !== 'Published' ? (
                          <button onClick={() => handlePublish(r._id, r.studentName)} className="exam-btn exam-btn-success exam-btn-sm">
                            🚀 Publish Marksheet
                          </button>
                        ) : (
                          <span style={{ color: '#16a34a', fontWeight: 800, fontSize: '0.8rem' }}>✓ Live on Portal</span>
                        )}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="9" style={{ textAlign: 'center', padding: '30px' }}>No results pending review.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </ExamCard>
    </ExamLayout>
  );
};

export default ResultReviewPublish;
