import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../../context/AuthContext';
import StudentLayout from '../../components/student/StudentLayout';
import StudentPageHeader from '../../components/StudentPageHeader';
import api from '../../services/api';
import Loading from '../../components/Loading';

const StudentHallTicket = () => {
  const { user } = useContext(AuthContext);
  const [ticket, setTicket] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchHallTicket();
  }, [user]);

  const fetchHallTicket = async () => {
    try {
      const rollNoParam = user?.rollNo || 'IT-101';
      const res = await api.get(`/hall-tickets/student/${rollNoParam}`);
      setTicket(res.data);
      setLoading(false);
    } catch (err) {
      console.error('Error fetching hall ticket:', err);
      setLoading(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <StudentLayout>
      <StudentPageHeader
        icon="🎟️"
        title="Official Examination Hall Ticket"
        subtitle="Official candidate admit card for university & college term end examinations"
        extraAction={
          ticket && (
            <button onClick={handlePrint} className="student-btn student-btn-success">
              🖨️ Print Hall Ticket
            </button>
          )
        }
      />

      {loading ? (
        <Loading message="Loading candidate hall ticket..." />
      ) : ticket ? (
        <div className="student-card" style={{ maxWidth: '900px', margin: '0 auto 30px', padding: '30px', border: '2px solid #7e22ce', borderRadius: '16px', background: '#ffffff' }}>
          {/* Header Banner */}
          <div style={{ textAlign: 'center', borderBottom: '2.5px solid #7e22ce', paddingBottom: '16px', marginBottom: '20px' }}>
            <h3 style={{ color: '#1e1b4b', fontSize: '1.25rem', fontWeight: 800, margin: 0 }}>Gokhale Education Society's</h3>
            <h1 style={{ color: '#7e22ce', fontSize: '1.65rem', fontWeight: 900, margin: '4px 0 2px' }}>
              N.B. MEHTA (VALWADA) SCIENCE COLLEGE
            </h1>
            <p style={{ fontSize: '0.86rem', color: '#475569', margin: 0 }}>
              (Affiliated to University of Mumbai) | Bordi - 401701 | Examination Department
            </p>
            <div style={{ marginTop: '12px', background: '#1e1b4b', color: '#facc15', padding: '8px 16px', fontWeight: 800, borderRadius: '8px', fontSize: '0.92rem', letterSpacing: '0.5px', textTransform: 'uppercase' }}>
              {ticket.examName || 'OFFICIAL EXAMINATION ADMIT CARD'} ({ticket.academicYear || '2026-2027'})
            </div>
          </div>

          {/* Student & Exam Metadata Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 140px', gap: '20px', marginBottom: '24px', background: '#f8fafc', padding: '18px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
            <div style={{ fontSize: '0.9rem', lineHeight: '1.8', color: '#334155', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px 16px' }}>
              <p style={{ margin: 0 }}><strong>Candidate Name:</strong> {ticket.studentName || user?.name}</p>
              <p style={{ margin: 0 }}><strong>PRN / Enrollment:</strong> <code>{ticket.prn || 'PRN-2026-108'}</code></p>

              <p style={{ margin: 0 }}><strong>Roll Number:</strong> <code>{ticket.rollNo || user?.rollNo}</code></p>
              <p style={{ margin: 0 }}><strong>Seat Number:</strong> <span style={{ color: '#7e22ce', fontWeight: 800 }}>{ticket.seatNo || 'S-108'}</span></p>

              <p style={{ margin: 0 }}><strong>Course & Dept:</strong> {ticket.course || user?.course} ({ticket.department || 'IT & CS'})</p>
              <p style={{ margin: 0 }}><strong>Semester & Div:</strong> {ticket.semester || user?.semester} (Div {ticket.division || 'A'})</p>

              <p style={{ margin: 0 }}><strong>Exam Center:</strong> {ticket.examCenter || 'N.B. Mehta Science College, Bordi'}</p>
              <p style={{ margin: 0 }}><strong>Hall / Venue:</strong> {ticket.venue || ticket.roomNo || 'Main Block, Hall 3'}</p>

              <p style={{ margin: 0 }}><strong>Exam Type:</strong> <span className="student-badge student-badge-purple">{ticket.examType || 'Semester'}</span></p>
              <p style={{ margin: 0 }}><strong>Reporting Time:</strong> {ticket.reportingTime || '09:30 AM'}</p>
            </div>

            <div style={{ textAlign: 'center', border: '1.5px solid #cbd5e1', padding: '10px', borderRadius: '12px', background: '#ffffff' }}>
              {ticket.candidatePhoto ? (
                <img src={ticket.candidatePhoto} alt="Candidate" style={{ width: '90px', height: '105px', objectFit: 'cover', borderRadius: '6px', margin: '0 auto 6px' }} />
              ) : (
                <div style={{ width: '90px', height: '100px', background: '#ede9fe', margin: '0 auto 6px', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2.5rem' }}>
                  🧑‍🎓
                </div>
              )}
              <small style={{ fontSize: '0.72rem', color: '#64748b', fontWeight: 700, display: 'block' }}>Candidate Photo</small>
            </div>
          </div>

          {/* Exam Timetable Schedule Table */}
          <h4 style={{ color: '#1e1b4b', marginBottom: '10px', fontSize: '1.05rem', fontWeight: 800 }}>
            📅 Subject Examination Timetable Schedule
          </h4>
          <div className="student-table-responsive" style={{ marginBottom: '24px' }}>
            <table className="student-table">
              <thead>
                <tr>
                  <th>Paper Code</th>
                  <th>Subject Name</th>
                  <th>Exam Date</th>
                  <th>Time Slot</th>
                  <th>Room / Hall</th>
                  <th>Max Marks</th>
                </tr>
              </thead>
              <tbody>
                {ticket.schedule && ticket.schedule.length > 0 ? (
                  ticket.schedule.map((item, idx) => (
                    <tr key={idx}>
                      <td><code>{item.code || `USIT50${idx + 1}`}</code></td>
                      <td><strong>{item.subject}</strong></td>
                      <td>{item.date}</td>
                      <td>{item.time}</td>
                      <td><span className="student-badge student-badge-info">{item.room || ticket.roomNo || 'Hall 3'}</span></td>
                      <td>{item.maxMarks || 75}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="6" style={{ textAlign: 'center', padding: '20px' }}>No exam schedule entries available.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Instructions & Signatures */}
          <div style={{ background: '#fef2f2', padding: '16px', borderRadius: '12px', border: '1px solid #fecaca', fontSize: '0.82rem', marginBottom: '30px', color: '#991b1b', lineHeight: '1.6' }}>
            <p style={{ fontWeight: 800, margin: '0 0 6px', fontSize: '0.88rem' }}>⚠️ Important Examination Rules & Instructions:</p>
            <ol style={{ margin: 0, paddingLeft: '18px' }}>
              <li>Candidate must present this official Hall Ticket along with College Identity Card at the examination hall.</li>
              <li>Mobile phones, smartwatches, calculators (unless permitted), and electronic devices are strictly prohibited.</li>
              <li>Candidates must be seated in their designated hall 15 minutes before the reporting time ({ticket.reportingTime || '09:30 AM'}).</li>
              <li>Late entry after 30 minutes from commencement of examination will NOT be allowed.</li>
            </ol>
          </div>

          {/* Official Signatures Footer */}
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '40px', textAlign: 'center', color: '#334155', fontWeight: 700, fontSize: '0.86rem' }}>
            <div>
              <div style={{ height: '35px', borderBottom: '1.5px dashed #94a3b8', width: '180px', margin: '0 auto 6px' }}></div>
              <p style={{ margin: 0 }}>Candidate Signature</p>
            </div>
            <div>
              <div style={{ height: '35px', borderBottom: '1.5px dashed #94a3b8', width: '180px', margin: '0 auto 6px' }}></div>
              <p style={{ margin: 0 }}>Senior Supervisor Signature</p>
            </div>
            <div>
              <div style={{ height: '35px', borderBottom: '1.5px dashed #94a3b8', width: '180px', margin: '0 auto 6px', color: '#7e22ce' }}>Prof. Examination Controller</div>
              <p style={{ margin: 0 }}>Controller of Examinations</p>
            </div>
          </div>
        </div>
      ) : (
        <div className="student-card" style={{ textAlign: 'center', padding: '40px' }}>
          <div className="student-empty-box">
            <span className="student-empty-icon">🎟️</span>
            <p className="student-empty-text">No Hall Ticket published yet for Roll No ({user?.rollNo || 'N/A'}).</p>
          </div>
        </div>
      )}
    </StudentLayout>
  );
};

export default StudentHallTicket;
