import React, { useState, useEffect } from 'react';
import TeacherLayout from '../../components/teacher/TeacherLayout';
import TeacherPageHeader from '../../components/teacher/TeacherPageHeader';
import TeacherCard from '../../components/teacher/TeacherCard';
import api from '../../services/api';
import Loading from '../../components/Loading';

const AttendanceReport = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchLogs();
  }, []);

  const fetchLogs = async () => {
    try {
      const res = await api.get('/attendance');
      setLogs(res.data || []);
      setLoading(false);
    } catch (err) {
      console.error('Error loading attendance logs:', err);
      setLoading(false);
    }
  };

  const totalLogs = logs.length;
  const totalPresent = logs.filter(l => l.status === 'Present').length;
  const totalAbsent = logs.filter(l => l.status === 'Absent').length;
  const overallPct = totalLogs > 0 ? ((totalPresent / totalLogs) * 100).toFixed(1) : '0.0';

  const filteredLogs = logs.filter(l =>
    l.studentName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    l.rollNo.toLowerCase().includes(searchTerm.toLowerCase()) ||
    l.subject.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <TeacherLayout>
      <TeacherPageHeader
        icon="📊"
        title="Class Attendance Analytics & Report"
        subtitle="Overall lecture attendance logs, student attendance counts & percentages"
      />

      <div className="teacher-summary-grid">
        <div className="teacher-summary-box">
          <span className="teacher-summary-label">Total Conducted Lectures</span>
          <span className="teacher-summary-value">{totalLogs}</span>
          <span className="teacher-summary-sub">Recorded lecture logs</span>
        </div>

        <div className="teacher-summary-box" style={{ background: '#f0fdf4', borderColor: '#bbf7d0' }}>
          <span className="teacher-summary-label" style={{ color: '#15803d' }}>Total Present Marks</span>
          <span className="teacher-summary-value" style={{ color: '#16a34a' }}>{totalPresent}</span>
          <span className="teacher-summary-sub">Present attendances</span>
        </div>

        <div className="teacher-summary-box" style={{ background: '#fef2f2', borderColor: '#fecaca' }}>
          <span className="teacher-summary-label" style={{ color: '#b91c1c' }}>Total Absent Marks</span>
          <span className="teacher-summary-value" style={{ color: '#dc2626' }}>{totalAbsent}</span>
          <span className="teacher-summary-sub">Absent attendances</span>
        </div>

        <div className="teacher-summary-box">
          <span className="teacher-summary-label">Average Class %</span>
          <span className="teacher-summary-value" style={{ color: Number(overallPct) >= 75 ? '#16a34a' : '#dc2626' }}>
            {overallPct}%
          </span>
          <span className="teacher-summary-sub">Across all logged subjects</span>
        </div>
      </div>

      <TeacherCard
        title={`📋 Detailed Attendance Logs (${filteredLogs.length})`}
        extraHeader={
          <input
            type="text"
            className="teacher-input"
            placeholder="🔍 Search name, roll, subject..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{ width: '260px', padding: '6px 12px', fontSize: '0.82rem' }}
          />
        }
      >
        {loading ? (
          <Loading message="Loading attendance logs..." />
        ) : (
          <div className="teacher-table-responsive">
            <table className="teacher-table">
              <thead>
                <tr>
                  <th>Roll No</th>
                  <th>Student Name</th>
                  <th>Subject</th>
                  <th>Lecture Date</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {filteredLogs.length > 0 ? (
                  filteredLogs.map((log) => (
                    <tr key={log._id}>
                      <td><strong>{log.rollNo}</strong></td>
                      <td>{log.studentName}</td>
                      <td><strong>{log.subject}</strong></td>
                      <td>{log.date}</td>
                      <td>
                        <span className={`teacher-badge ${log.status === 'Present' ? 'teacher-badge-success' : 'teacher-badge-danger'}`}>
                          {log.status}
                        </span>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="5" style={{ textAlign: 'center', padding: '30px' }}>
                      <div className="teacher-empty-box">
                        <span className="teacher-empty-icon">📊</span>
                        <p className="teacher-empty-text">No attendance logs recorded yet.</p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </TeacherCard>
    </TeacherLayout>
  );
};

export default AttendanceReport;
