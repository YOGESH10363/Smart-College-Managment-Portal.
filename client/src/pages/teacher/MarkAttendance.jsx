import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../../context/AuthContext';
import TeacherLayout from '../../components/teacher/TeacherLayout';
import TeacherPageHeader from '../../components/teacher/TeacherPageHeader';
import TeacherCard from '../../components/teacher/TeacherCard';
import api from '../../services/api';
import Loading from '../../components/Loading';

const MarkAttendance = () => {
  const { user } = useContext(AuthContext);

  // Class & Lecture Selection State
  const [department, setDepartment] = useState(user?.department || 'Information Technology');
  const [course, setCourse] = useState(user?.course || 'BSc IT');
  const [semester, setSemester] = useState(user?.semester || 'Semester V');
  const [division, setDivision] = useState('A');
  const [subject, setSubject] = useState(user?.subject || 'Advanced Web Development');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);

  // Roster & Attendance State
  const [students, setStudents] = useState([]);
  const [attendanceMap, setAttendanceMap] = useState({});
  const [hasExistingRecords, setHasExistingRecords] = useState(false);
  const [loading, setLoading] = useState(false);
  const [hasLoaded, setHasLoaded] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  // Pre-load initial roster for default selection on mount
  useEffect(() => {
    handleLoadStudents();
  }, []);

  const handleLoadStudents = async () => {
    setMessage({ type: '', text: '' });
    if (!subject || !date) {
      setMessage({ type: 'danger', text: 'Please select subject and date.' });
      return;
    }

    try {
      setLoading(true);
      setHasLoaded(true);

      const queryParams = new URLSearchParams({
        department,
        course,
        semester,
        division
      }).toString();

      // Fetch students for selected class and existing attendance for date & subject concurrently
      const [stuRes, attRes] = await Promise.all([
        api.get(`/students?${queryParams}`),
        api.get(`/attendance?subject=${encodeURIComponent(subject)}&date=${date}`)
      ]);

      const studentList = stuRes.data || [];
      const existingAtt = attRes.data || [];

      setStudents(studentList);

      if (studentList.length === 0) {
        setMessage({ type: 'warning', text: 'No students found for the selected class.' });
        setAttendanceMap({});
        setHasExistingRecords(false);
        setLoading(false);
        return;
      }

      // Check if existing records exist for this subject and date
      const relevantAtt = existingAtt.filter(a => a.subject === subject && a.date === date);
      const isExisting = relevantAtt.length > 0;
      setHasExistingRecords(isExisting);

      // Build rollNo -> status map
      const map = {};
      studentList.forEach(s => {
        const found = existingAtt.find(a => a.rollNo === s.rollNo);
        map[s.rollNo] = found ? found.status : 'Present';
      });

      setAttendanceMap(map);
      setLoading(false);
    } catch (err) {
      console.error('Error loading attendance roster:', err);
      setMessage({ type: 'danger', text: 'Unable to load students.' });
      setLoading(false);
    }
  };

  const handleStatusChange = (rollNo, status) => {
    setAttendanceMap(prev => ({ ...prev, [rollNo]: status }));
  };

  const handleMarkAll = (status) => {
    const map = {};
    students.forEach(s => {
      map[s.rollNo] = status;
    });
    setAttendanceMap(map);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage({ type: '', text: '' });

    if (!subject || !date) {
      setMessage({ type: 'danger', text: 'Please select subject and date.' });
      return;
    }

    if (students.length === 0) {
      setMessage({ type: 'danger', text: 'No students to mark attendance for.' });
      return;
    }

    const payload = students.map(s => ({
      studentId: s._id,
      studentName: s.name,
      rollNo: s.rollNo,
      subject,
      date,
      status: attendanceMap[s.rollNo] || 'Present',
      department: s.department || department,
      course: s.course || course,
      semester: s.semester || semester,
      division: s.division || division
    }));

    try {
      await api.post('/attendance', payload);

      const isUpdate = hasExistingRecords;
      setHasExistingRecords(true);

      setMessage({
        type: 'success',
        text: isUpdate ? 'Attendance updated successfully.' : 'Attendance saved successfully.'
      });
    } catch (err) {
      console.error('Error saving attendance:', err);
      setMessage({ type: 'danger', text: 'Unable to save attendance.' });
    }
  };

  return (
    <TeacherLayout>
      <TeacherPageHeader
        icon="📝"
        title="Teacher Lecture Attendance Roster"
        subtitle="Select class, subject, and date to mark or edit student attendance with MongoDB persistence"
      />

      {message.text && (
        <div className={`teacher-badge ${message.type === 'success' ? 'teacher-badge-success' : message.type === 'warning' ? 'teacher-badge-warning' : 'teacher-badge-danger'}`} style={{ width: '100%', padding: '12px', marginBottom: '20px', fontSize: '0.88rem' }}>
          {message.type === 'success' ? '✅' : message.type === 'warning' ? 'ℹ️' : '⚠️'} {message.text}
        </div>
      )}

      {/* Class & Subject Selection Panel */}
      <TeacherCard title="🏫 Select Class & Subject Filter">
        <div className="teacher-grid-3">
          <div className="teacher-form-group">
            <label className="teacher-label">Department *</label>
            <select className="teacher-select" value={department} onChange={(e) => setDepartment(e.target.value)}>
              <option value="Information Technology">Information Technology</option>
              <option value="Computer Science">Computer Science</option>
              <option value="Information Technology & Computer Science">Information Technology & Computer Science</option>
              <option value="Commerce">Commerce</option>
              <option value="Physics">Physics</option>
              <option value="Chemistry">Chemistry</option>
            </select>
          </div>

          <div className="teacher-form-group">
            <label className="teacher-label">Course / Program *</label>
            <select className="teacher-select" value={course} onChange={(e) => setCourse(e.target.value)}>
              <option value="BSc IT">BSc IT</option>
              <option value="BSc CS">BSc CS</option>
              <option value="BCA">BCA</option>
              <option value="B.Com">B.Com</option>
            </select>
          </div>

          <div className="teacher-form-group">
            <label className="teacher-label">Semester *</label>
            <select className="teacher-select" value={semester} onChange={(e) => setSemester(e.target.value)}>
              <option value="Semester I">Semester I</option>
              <option value="Semester II">Semester II</option>
              <option value="Semester III">Semester III</option>
              <option value="Semester IV">Semester IV</option>
              <option value="Semester V">Semester V</option>
              <option value="Semester VI">Semester VI</option>
            </select>
          </div>
        </div>

        <div className="teacher-grid-3" style={{ marginTop: '14px' }}>
          <div className="teacher-form-group">
            <label className="teacher-label">Division / Class *</label>
            <select className="teacher-select" value={division} onChange={(e) => setDivision(e.target.value)}>
              <option value="A">Division A</option>
              <option value="B">Division B</option>
              <option value="C">Division C</option>
            </select>
          </div>

          <div className="teacher-form-group">
            <label className="teacher-label">Assigned Subject *</label>
            <select className="teacher-select" value={subject} onChange={(e) => setSubject(e.target.value)} required>
              <option value="Advanced Web Development">Advanced Web Development</option>
              <option value="Software Quality Assurance">Software Quality Assurance</option>
              <option value="Security in Computing">Security in Computing</option>
              <option value="Business Intelligence">Business Intelligence</option>
              <option value="Enterprise Java">Enterprise Java</option>
              <option value="Database Systems">Database Systems</option>
              <option value="Software Engineering">Software Engineering</option>
            </select>
          </div>

          <div className="teacher-form-group">
            <label className="teacher-label">Lecture Date *</label>
            <input
              type="date"
              className="teacher-input"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              required
            />
          </div>
        </div>

        <div style={{ marginTop: '18px', display: 'flex', gap: '12px' }}>
          <button type="button" onClick={handleLoadStudents} className="teacher-btn teacher-btn-primary">
            🔍 Load Students
          </button>
        </div>
      </TeacherCard>

      {/* Student Roster & Attendance Table */}
      {hasLoaded && (
        <TeacherCard title={`📋 Student Attendance Roster (${students.length} Students)`}>
          <form onSubmit={handleSubmit}>
            {/* Quick Action Controls */}
            <div style={{ display: 'flex', gap: '12px', marginBottom: '20px', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', gap: '10px' }}>
                <button type="button" onClick={() => handleMarkAll('Present')} className="teacher-btn teacher-btn-success teacher-btn-sm">
                  ✅ Mark All Present
                </button>
                <button type="button" onClick={() => handleMarkAll('Absent')} className="teacher-btn teacher-btn-danger teacher-btn-sm">
                  ❌ Mark All Absent
                </button>
              </div>

              {hasExistingRecords && (
                <span className="teacher-badge teacher-badge-info" style={{ fontSize: '0.82rem', padding: '6px 14px' }}>
                  ℹ️ Existing Attendance Loaded — Click UPDATE to Save Changes
                </span>
              )}
            </div>

            {loading ? (
              <Loading message="Loading student roster & attendance records..." />
            ) : students.length > 0 ? (
              <div className="teacher-table-responsive">
                <table className="teacher-table">
                  <thead>
                    <tr>
                      <th style={{ width: '120px' }}>Roll No</th>
                      <th style={{ width: '140px' }}>Student ID</th>
                      <th>Student Name</th>
                      <th style={{ width: '220px', textAlign: 'center' }}>Attendance Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {students.map((s) => {
                      const isPresent = attendanceMap[s.rollNo] === 'Present';
                      const isAbsent = attendanceMap[s.rollNo] === 'Absent';
                      return (
                        <tr key={s._id}>
                          <td><strong>{s.rollNo}</strong></td>
                          <td><code>{s.studentId || `STU-${s.rollNo}`}</code></td>
                          <td><strong>{s.name}</strong></td>
                          <td style={{ textAlign: 'center' }}>
                            <div style={{ display: 'inline-flex', gap: '8px' }}>
                              <button
                                type="button"
                                onClick={() => handleStatusChange(s.rollNo, 'Present')}
                                className={`teacher-btn teacher-btn-sm ${isPresent ? 'teacher-btn-success' : 'teacher-btn-secondary'}`}
                                style={{
                                  fontWeight: isPresent ? '800' : '500',
                                  transform: isPresent ? 'scale(1.04)' : 'none',
                                  boxShadow: isPresent ? '0 2px 8px rgba(22, 163, 74, 0.4)' : 'none'
                                }}
                              >
                                ✅ Present
                              </button>
                              <button
                                type="button"
                                onClick={() => handleStatusChange(s.rollNo, 'Absent')}
                                className={`teacher-btn teacher-btn-sm ${isAbsent ? 'teacher-btn-danger' : 'teacher-btn-secondary'}`}
                                style={{
                                  fontWeight: isAbsent ? '800' : '500',
                                  transform: isAbsent ? 'scale(1.04)' : 'none',
                                  boxShadow: isAbsent ? '0 2px 8px rgba(220, 38, 38, 0.4)' : 'none'
                                }}
                              >
                                ❌ Absent
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <div style={{ textAlign: 'center', padding: '30px', color: '#64748b' }}>
                <p>No students found for the selected class.</p>
              </div>
            )}

            {students.length > 0 && (
              <div style={{ marginTop: '24px' }}>
                <button type="submit" className="teacher-btn teacher-btn-primary" style={{ padding: '12px 28px', fontSize: '0.95rem' }}>
                  {hasExistingRecords ? '💾 UPDATE ATTENDANCE' : '💾 SAVE ATTENDANCE'}
                </button>
              </div>
            )}
          </form>
        </TeacherCard>
      )}
    </TeacherLayout>
  );
};

export default MarkAttendance;
