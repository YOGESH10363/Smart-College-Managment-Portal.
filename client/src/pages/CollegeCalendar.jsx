import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import StudentLayout from '../components/student/StudentLayout';
import TeacherLayout from '../components/teacher/TeacherLayout';
import AdminLayout from '../components/admin/AdminLayout';
import OfficeLayout from '../components/office/OfficeLayout';
import LibrarianLayout from '../components/librarian/LibrarianLayout';
import ExamLayout from '../components/exam_dept/ExamLayout';
import StudentPageHeader from '../components/StudentPageHeader';
import api from '../services/api';
import Loading from '../components/Loading';

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

const CATEGORIES = [
  { id: 'all', label: 'All Events', icon: '🌐', color: '#6366f1' },
  { id: 'Academic', label: 'Academic', icon: '🎓', color: '#2563eb' },
  { id: 'Internal Examination', label: 'Internal Exam', icon: '📝', color: '#7e22ce' },
  { id: 'Semester Examination', label: 'Semester Exam', icon: '📚', color: '#dc2626' },
  { id: 'Practical Examination', label: 'Practical Exam', icon: '🧪', color: '#d97706' },
  { id: 'College Events', label: 'College Events', icon: '🏫', color: '#059669' },
  { id: 'Holiday', label: 'Holiday', icon: '🎉', color: '#e11d48' },
  { id: 'Admission', label: 'Admission', icon: '📢', color: '#0284c7' },
  { id: 'Assignment / Submission', label: 'Submission', icon: '📄', color: '#4f46e5' },
  { id: 'Fee Deadline', label: 'Fee Deadline', icon: '💰', color: '#b91c1c' },
  { id: 'Application Deadline', label: 'App Deadline', icon: '📋', color: '#ca8a04' },
  { id: 'Administrative', label: 'Administrative', icon: '🏛️', color: '#475569' }
];

const CollegeCalendar = () => {
  const { user } = useContext(AuthContext);
  const role = user?.role || 'student';

  const [currentYear, setCurrentYear] = useState(2026);
  const [currentMonth, setCurrentMonth] = useState(7); // August (0-indexed: 7)
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedEvent, setSelectedEvent] = useState(null);

  useEffect(() => {
    fetchCalendarEvents();
  }, [currentYear, currentMonth, categoryFilter, searchTerm, user]);

  const fetchCalendarEvents = async () => {
    try {
      setLoading(true);
      const queryParams = new URLSearchParams({
        role: role,
        year: currentYear,
        month: currentMonth + 1,
        category: categoryFilter,
        search: searchTerm
      }).toString();

      const res = await api.get(`/events?${queryParams}`);
      setEvents(res.data || []);
      setLoading(false);
    } catch (err) {
      console.error('Error fetching calendar events:', err);
      setLoading(false);
    }
  };

  const handlePrevMonth = () => {
    if (currentMonth === 0) {
      setCurrentMonth(11);
      setCurrentYear(currentYear - 1);
    } else {
      setCurrentMonth(currentMonth - 1);
    }
  };

  const handleNextMonth = () => {
    if (currentMonth === 11) {
      setCurrentMonth(0);
      setCurrentYear(currentYear + 1);
    } else {
      setCurrentMonth(currentMonth + 1);
    }
  };

  // Calendar Grid Calculation using JavaScript Date API
  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
  const firstDayOfWeek = new Date(currentYear, currentMonth, 1).getDay(); // 0 = Sunday, 1 = Monday...

  const calendarDays = [];
  // Blank padding slots before 1st day of month
  for (let i = 0; i < firstDayOfWeek; i++) {
    calendarDays.push(null);
  }
  // Days 1 to 31
  for (let day = 1; day <= daysInMonth; day++) {
    calendarDays.push(day);
  }

  // Get Events for a specific day
  const getEventsForDay = (day) => {
    if (!day) return [];
    const formattedDate = `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    return events.filter(evt => evt.date === formattedDate);
  };

  const content = (
    <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
      <StudentPageHeader
        icon="📅"
        title="Official Academic College Calendar"
        subtitle="Complete one-year academic schedule, examinations, holidays, fee deadlines & official campus events"
        hideBackBtn={role !== 'student' && role !== 'teacher'}
      />

      {/* Month & Year Controller Bar */}
      <div style={{ background: '#ffffff', padding: '16px 24px', borderRadius: '16px', border: '1px solid #cbd5e1', marginBottom: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '14px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <button onClick={handlePrevMonth} className="student-btn student-btn-secondary" style={{ padding: '8px 14px' }}>
            ◀ Previous Month
          </button>
          <h2 style={{ margin: 0, color: '#1e1b4b', fontSize: '1.4rem', fontWeight: 900, minWidth: '200px', textAlign: 'center' }}>
            {MONTH_NAMES[currentMonth]} {currentYear}
          </h2>
          <button onClick={handleNextMonth} className="student-btn student-btn-secondary" style={{ padding: '8px 14px' }}>
            Next Month ▶
          </button>
        </div>

        <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
          <select className="student-select" value={currentYear} onChange={(e) => setCurrentYear(Number(e.target.value))} style={{ width: '100px', padding: '8px' }}>
            <option value={2025}>2025</option>
            <option value={2026}>2026</option>
            <option value={2027}>2027</option>
          </select>

          <select className="student-select" value={currentMonth} onChange={(e) => setCurrentMonth(Number(e.target.value))} style={{ width: '140px', padding: '8px' }}>
            {MONTH_NAMES.map((m, idx) => (
              <option key={idx} value={idx}>{m}</option>
            ))}
          </select>

          <input
            type="text"
            className="student-input"
            placeholder="🔍 Search event..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{ width: '180px', padding: '8px' }}
          />
        </div>
      </div>

      {/* Category Legend & Filter Strip */}
      <div style={{ display: 'flex', gap: '8px', overflowX: 'auto', paddingBottom: '12px', marginBottom: '20px' }}>
        {CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setCategoryFilter(cat.id)}
            style={{
              background: categoryFilter === cat.id ? cat.color : '#ffffff',
              color: categoryFilter === cat.id ? '#ffffff' : '#334155',
              border: `1.5px solid ${cat.color}`,
              padding: '6px 14px',
              borderRadius: '20px',
              fontWeight: 700,
              fontSize: '0.82rem',
              cursor: 'pointer',
              whiteSpace: 'nowrap',
              display: 'flex',
              alignItems: 'center',
              gap: '6px'
            }}
          >
            <span>{cat.icon}</span>
            <span>{cat.label}</span>
          </button>
        ))}
      </div>

      {/* Event Details Popup Modal */}
      {selectedEvent && (
        <div style={{ background: '#ffffff', padding: '24px', borderRadius: '16px', border: '2px solid #7e22ce', marginBottom: '24px', boxShadow: '0 10px 25px -5px rgba(0,0,0,0.1)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '2px solid #e2e8f0', paddingBottom: '10px', marginBottom: '14px' }}>
            <h3 style={{ margin: 0, color: '#1e1b4b', fontSize: '1.25rem', fontWeight: 800 }}>
              📌 {selectedEvent.title}
            </h3>
            <button onClick={() => setSelectedEvent(null)} className="student-btn student-btn-secondary" style={{ padding: '4px 10px' }}>
              ✕ Close
            </button>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px 16px', fontSize: '0.9rem', color: '#334155', background: '#f8fafc', padding: '16px', borderRadius: '12px', marginBottom: '14px' }}>
            <p style={{ margin: 0 }}><strong>Date:</strong> <code>{selectedEvent.date}</code></p>
            <p style={{ margin: 0 }}><strong>Time:</strong> {selectedEvent.startTime || selectedEvent.time || '10:00 AM'}</p>

            <p style={{ margin: 0 }}><strong>Category:</strong> <span className="student-badge student-badge-purple">{selectedEvent.category || 'Academic'}</span></p>
            <p style={{ margin: 0 }}><strong>Venue / Location:</strong> {selectedEvent.venue || 'Main Campus'}</p>

            <p style={{ margin: 0 }}><strong>Organizer:</strong> {selectedEvent.organizer || 'College Admin'}</p>
            <p style={{ margin: 0 }}><strong>Target Audience:</strong> <span className="student-badge student-badge-info">{Array.isArray(selectedEvent.targetAudience) ? selectedEvent.targetAudience.join(', ') : 'All Users'}</span></p>

            <p style={{ margin: '8px 0 0', gridColumn: '1 / -1', lineHeight: '1.6' }}>
              <strong>Description:</strong> {selectedEvent.description}
            </p>
          </div>
        </div>
      )}

      {/* Main Full Month 7-Column Calendar Grid */}
      <div style={{ background: '#ffffff', padding: '20px', borderRadius: '16px', border: '1px solid #cbd5e1', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)' }}>
        {loading ? (
          <Loading message={`Loading ${MONTH_NAMES[currentMonth]} ${currentYear} calendar events...`} />
        ) : (
          <div>
            {/* Days of Week Header */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '8px', marginBottom: '10px', textAlign: 'center', fontWeight: 800, color: '#475569', fontSize: '0.88rem' }}>
              <div style={{ color: '#ef4444' }}>SUN</div>
              <div>MON</div>
              <div>TUE</div>
              <div>WED</div>
              <div>THU</div>
              <div>FRI</div>
              <div>SAT</div>
            </div>

            {/* Calendar Days Cells Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '8px' }}>
              {calendarDays.map((day, idx) => {
                if (day === null) {
                  return <div key={idx} style={{ background: '#f8fafc', minHeight: '100px', borderRadius: '10px', border: '1px solid #f1f5f9' }}></div>;
                }

                const dayEvents = getEventsForDay(day);
                const isToday = day === new Date().getDate() && currentMonth === new Date().getMonth() && currentYear === new Date().getFullYear();

                return (
                  <div
                    key={idx}
                    style={{
                      background: isToday ? '#f0fdf4' : '#ffffff',
                      border: isToday ? '2px solid #16a34a' : '1px solid #e2e8f0',
                      borderRadius: '10px',
                      padding: '8px',
                      minHeight: '110px',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '4px'
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontWeight: 900, color: isToday ? '#16a34a' : '#1e1b4b', fontSize: '0.95rem' }}>
                        {day}
                      </span>
                      {isToday && <span className="student-badge student-badge-success" style={{ fontSize: '0.65rem', padding: '2px 4px' }}>TODAY</span>}
                    </div>

                    {/* Render Event Badges on Cell */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '3px', overflowY: 'auto', maxHeight: '75px' }}>
                      {dayEvents.map((evt) => {
                        const catObj = CATEGORIES.find(c => c.id === evt.category) || CATEGORIES[0];
                        return (
                          <div
                            key={evt._id}
                            onClick={() => setSelectedEvent(evt)}
                            style={{
                              background: catObj.color,
                              color: '#ffffff',
                              padding: '3px 6px',
                              borderRadius: '6px',
                              fontSize: '0.72rem',
                              fontWeight: 700,
                              cursor: 'pointer',
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              whiteSpace: 'nowrap'
                            }}
                            title={`${evt.title} (${evt.time || 'All Day'})`}
                          >
                            {catObj.icon} {evt.title}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Roster List of Events in Month */}
      <div style={{ marginTop: '30px', background: '#ffffff', padding: '20px', borderRadius: '16px', border: '1px solid #cbd5e1' }}>
        <h3 style={{ color: '#1e1b4b', marginBottom: '14px', fontSize: '1.1rem', fontWeight: 800 }}>
          📋 Event List for {MONTH_NAMES[currentMonth]} {currentYear} ({events.length})
        </h3>
        {events.length > 0 ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {events.map((evt) => {
              const catObj = CATEGORIES.find(c => c.id === evt.category) || CATEGORIES[0];
              return (
                <div key={evt._id} onClick={() => setSelectedEvent(evt)} style={{ padding: '12px 16px', background: '#f8fafc', borderRadius: '10px', borderLeft: `4px solid ${catObj.color}`, display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer' }}>
                  <div>
                    <h4 style={{ margin: 0, color: '#1e1b4b', fontSize: '0.95rem', fontWeight: 800 }}>
                      {catObj.icon} {evt.title}
                    </h4>
                    <p style={{ margin: '4px 0 0', color: '#64748b', fontSize: '0.82rem' }}>
                      📅 {evt.date} | 📍 {evt.venue || 'Main Campus'} | 👥 Target: {Array.isArray(evt.targetAudience) ? evt.targetAudience.join(', ') : 'All Users'}
                    </p>
                  </div>
                  <span className="student-badge student-badge-purple">{evt.category}</span>
                </div>
              );
            })}
          </div>
        ) : (
          <p style={{ textAlign: 'center', color: '#64748b', padding: '20px' }}>No events scheduled for this month.</p>
        )}
      </div>
    </div>
  );

  if (role === 'student') return <StudentLayout>{content}</StudentLayout>;
  if (role === 'teacher') return <TeacherLayout>{content}</TeacherLayout>;
  if (role === 'office') return <OfficeLayout>{content}</OfficeLayout>;
  if (role === 'librarian') return <LibrarianLayout>{content}</LibrarianLayout>;
  if (role === 'exam_department') return <ExamLayout>{content}</ExamLayout>;

  return <AdminLayout>{content}</AdminLayout>;
};

export default CollegeCalendar;
