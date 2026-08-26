import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../../context/AuthContext';
import StudentLayout from '../../components/student/StudentLayout';
import StudentPageHeader from '../../components/StudentPageHeader';
import StudentCard from '../../components/student/StudentCard';
import api from '../../services/api';
import Loading from '../../components/Loading';

const Attendance = () => {
  const { user } = useContext(AuthContext);
  const [attendanceList, setAttendanceList] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAttendance();
  }, [user]);

  const fetchAttendance = async () => {
    try {
      setLoading(true);
      const rollNoParam = user?.rollNo || 'IT-101';
      const res = await api.get(`/attendance/student/${rollNoParam}`);
      setAttendanceList(res.data || []);
      setLoading(false);
    } catch (err) {
      console.error('Error fetching attendance:', err);
      setLoading(false);
    }
  };

  const totalLectures = attendanceList.length;
  const presentCount = attendanceList.reduce((acc, curr) => curr.status === 'Present' ? acc + 1 : acc, 0);
  const overallPercentage = totalLectures > 0
    ? ((presentCount / totalLectures) * 100).toFixed(1)
    : '0.0';

  // Compute Subject-Wise Attendance Breakdown
  const subjectSummaryMap = {};
  attendanceList.forEach(item => {
    const subj = item.subject || 'General Subject';
    if (!subjectSummaryMap[subj]) {
      subjectSummaryMap[subj] = { total: 0, present: 0 };
    }
    subjectSummaryMap[subj].total += 1;
    if (item.status === 'Present') {
      subjectSummaryMap[subj].present += 1;
    }
  });

  const subjectSummaryList = Object.keys(subjectSummaryMap).map(subj => {
    const data = subjectSummaryMap[subj];
    const pct = data.total > 0 ? ((data.present / data.total) * 100).toFixed(1) : '0.0';
    return {
      subject: subj,
      total: data.total,
      present: data.present,
      percentage: Number(pct)
    };
  });

  return (
    <StudentLayout>
      <StudentPageHeader
        icon="📊"
        title="Attendance Record"
        subtitle="Check subject-wise dynamic attendance percentage & lecture history"
      />

      <StudentCard>
        <div className="student-summary-grid">
          <div className="student-summary-box">
            <span className="student-summary-label">Overall Attendance</span>
            <span className="student-summary-value" style={{ color: Number(overallPercentage) >= 75 ? '#16a34a' : '#dc2626' }}>
              {overallPercentage}%
            </span>
            <span className="student-summary-sub">{presentCount} Present out of {totalLectures} Total Lectures</span>
          </div>

          <div className="student-summary-box">
            <span className="student-summary-label">Student Details</span>
            <span className="student-summary-value" style={{ fontSize: '1.2rem' }}>{user?.name || 'Student'}</span>
            <span className="student-summary-sub">Roll No: {user?.rollNo || 'IT-101'}</span>
          </div>

          <div className="student-summary-box">
            <span className="student-summary-label">Requirement Status</span>
            <span className="student-summary-value" style={{ fontSize: '1.15rem' }}>
              {Number(overallPercentage) >= 75 ? '✅ Eligible' : '⚠️ Below 75% Criteria'}
            </span>
            <span className="student-summary-sub">Mandatory 75% attendance criterion</span>
          </div>
        </div>

        {/* Subject-Wise Dynamic Breakdown */}
        {subjectSummaryList.length > 0 && (
          <div style={{ marginBottom: '28px' }}>
            <h3 style={{ fontSize: '1.05rem', fontWeight: '700', marginBottom: '12px', color: '#1e293b' }}>
              📚 Subject-Wise Attendance Breakdown
            </h3>
            <div className="student-table-responsive">
              <table className="student-table">
                <thead>
                  <tr>
                    <th>Subject</th>
                    <th>Attended / Total</th>
                    <th>Attendance %</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {subjectSummaryList.map(s => (
                    <tr key={s.subject}>
                      <td><strong>{s.subject}</strong></td>
                      <td>{s.present} / {s.total} Lectures</td>
                      <td>
                        <strong style={{ color: s.percentage >= 75 ? '#16a34a' : '#dc2626' }}>
                          {s.percentage.toFixed(1)}%
                        </strong>
                      </td>
                      <td>
                        <span className={`student-badge ${s.percentage >= 75 ? 'student-badge-success' : 'student-badge-danger'}`}>
                          {s.percentage >= 75 ? 'Good' : 'Shortage'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        <h2 className="student-card-title">
          <span>📋 Lecture History ({attendanceList.length})</span>
        </h2>

        {loading ? (
          <Loading message="Loading attendance records..." />
        ) : (
          <div className="student-table-responsive">
            <table className="student-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Subject</th>
                  <th>Faculty Teacher</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {attendanceList.length > 0 ? (
                  attendanceList.map((item) => (
                    <tr key={item._id}>
                      <td>{item.date}</td>
                      <td><strong>{item.subject}</strong></td>
                      <td>{item.teacherName || 'Faculty Teacher'}</td>
                      <td>
                        <span className={`student-badge ${item.status === 'Present' ? 'student-badge-success' : 'student-badge-danger'}`}>
                          {item.status}
                        </span>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="4" style={{ textAlign: 'center', padding: '30px' }}>
                      <div className="student-empty-box">
                        <span className="student-empty-icon">📊</span>
                        <p className="student-empty-text">No lecture attendance records found for Roll No ({user?.rollNo || 'N/A'}).</p>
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

export default Attendance;
