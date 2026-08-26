import React, { useState, useEffect } from 'react';
import StudentLayout from '../../components/student/StudentLayout';
import StudentPageHeader from '../../components/StudentPageHeader';
import StudentCard from '../../components/student/StudentCard';
import api from '../../services/api';
import Loading from '../../components/Loading';

const StudentExams = () => {
  const [exams, setExams] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchExams();
  }, []);

  const fetchExams = async () => {
    try {
      const res = await api.get('/exams');
      setExams(res.data || []);
      setLoading(false);
    } catch (err) {
      console.error('Error fetching exams:', err);
      setLoading(false);
    }
  };

  return (
    <StudentLayout>
      <StudentPageHeader
        icon="📝"
        title="Exams & Timetable"
        subtitle="Internal, Semester, Practical & ATKT examination schedules"
      />

      <StudentCard title={`📋 Exam Timetable (${exams.length} Scheduled)`}>
        {loading ? (
          <Loading message="Loading exam schedule..." />
        ) : (
          <div className="student-table-responsive">
            <table className="student-table">
              <thead>
                <tr>
                  <th>Exam Title</th>
                  <th>Exam Type</th>
                  <th>Subject</th>
                  <th>Date</th>
                  <th>Time Slot</th>
                  <th>Hall / Venue</th>
                </tr>
              </thead>
              <tbody>
                {exams.length > 0 ? (
                  exams.map((e) => (
                    <tr key={e._id}>
                      <td><strong>{e.title}</strong></td>
                      <td><span className="student-badge student-badge-purple">{e.examType}</span></td>
                      <td>{e.subject}</td>
                      <td><strong>{e.date}</strong></td>
                      <td>{e.time || `${e.startTime} - ${e.endTime}`}</td>
                      <td><span className="student-badge student-badge-info">{e.room || 'Hall 3'}</span></td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="6" style={{ textAlign: 'center', padding: '30px' }}>
                      <div className="student-empty-box">
                        <span className="student-empty-icon">📝</span>
                        <p className="student-empty-text">No upcoming exams currently scheduled.</p>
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

export default StudentExams;
