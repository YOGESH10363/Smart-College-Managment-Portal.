import React, { useState, useEffect } from 'react';
import StudentLayout from '../../components/student/StudentLayout';
import StudentPageHeader from '../../components/StudentPageHeader';
import StudentCard from '../../components/student/StudentCard';
import api from '../../services/api';
import Loading from '../../components/Loading';

const Timetable = () => {
  const [schedule, setSchedule] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTimetable();
  }, []);

  const fetchTimetable = async () => {
    try {
      const res = await api.get('/timetable');
      setSchedule(res.data || []);
      setLoading(false);
    } catch (err) {
      console.error('Error fetching timetable:', err);
      setLoading(false);
    }
  };

  return (
    <StudentLayout>
      <StudentPageHeader
        icon="🗓️"
        title="Class Timetable"
        subtitle="Weekly lecture & lab class schedule"
      />

      <StudentCard title={`📋 Weekly Schedule (${schedule.length} Lectures)`}>
        {loading ? (
          <Loading message="Loading schedule..." />
        ) : (
          <div className="student-table-responsive">
            <table className="student-table">
              <thead>
                <tr>
                  <th>Day</th>
                  <th>Subject</th>
                  <th>Time Slot</th>
                  <th>Division / Batch</th>
                  <th>Faculty Teacher</th>
                </tr>
              </thead>
              <tbody>
                {schedule.length > 0 ? (
                  schedule.map((slot) => (
                    <tr key={slot._id}>
                      <td><strong>{slot.day}</strong></td>
                      <td><strong>{slot.subject}</strong></td>
                      <td><span className="student-badge student-badge-purple">{slot.time}</span></td>
                      <td>{slot.division}</td>
                      <td>{slot.faculty || 'Prof. Faculty'}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="5" style={{ textAlign: 'center', padding: '30px' }}>
                      <div className="student-empty-box">
                        <span className="student-empty-icon">🗓️</span>
                        <p className="student-empty-text">No timetable schedule available.</p>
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

export default Timetable;
