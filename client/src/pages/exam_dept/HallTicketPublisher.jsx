import React, { useState, useEffect } from 'react';
import ExamLayout from '../../components/exam_dept/ExamLayout';
import ExamPageHeader from '../../components/exam_dept/ExamPageHeader';
import ExamCard from '../../components/exam_dept/ExamCard';
import api from '../../services/api';
import Loading from '../../components/Loading';

const MASTER_DEPARTMENTS = [
  'Information Technology & Computer Science',
  'Microbiology',
  'Commerce',
  'Physics',
  'Chemistry',
  'Mathematics'
];

const EXAM_TYPES = ['Semester', 'Internal', 'Final', 'Practical', 'ATKT', 'Viva'];

const HallTicketPublisher = () => {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState({ type: '', text: '' });

  // Filters State
  const [filterCourse, setFilterCourse] = useState('all');
  const [filterSemester, setFilterSemester] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');

  // Mode Selection: Batch vs Individual Creation/Editing
  const [activeTab, setActiveTab] = useState('batch'); // 'batch' or 'individual'

  // Batch Form State
  const [batchForm, setBatchForm] = useState({
    course: 'BSc IT',
    department: MASTER_DEPARTMENTS[0],
    semester: 'Semester V',
    academicYear: '2026-2027',
    examName: 'B.Sc. IT Semester V Regular Examination',
    examType: 'Semester',
    examCenter: 'N.B. Mehta Science College, Bordi',
    venue: 'Main Academic Block, Hall 3',
    roomNo: 'Hall 3',
    status: 'Published'
  });
  const [generating, setGenerating] = useState(false);

  // Individual Form State
  const [editingTicket, setEditingTicket] = useState(null);
  const [indivForm, setIndivForm] = useState({
    studentName: '',
    rollNo: '',
    studentId: '',
    prn: '',
    course: 'BSc IT',
    department: MASTER_DEPARTMENTS[0],
    semester: 'Semester V',
    division: 'A',
    academicYear: '2026-2027',
    dob: '',
    email: '',
    phone: '',
    examType: 'Semester',
    examName: 'B.Sc. IT Semester V Regular Examination',
    examSession: 'Winter 2026',
    examCenter: 'N.B. Mehta Science College, Bordi',
    venue: 'Main Academic Block, Hall 3',
    roomNo: 'Hall 3',
    seatNo: '',
    reportingTime: '09:30 AM',
    status: 'Published',
    schedule: [
      { code: 'USIT501', subject: 'Software Quality Assurance', date: '2026-09-10', time: '10:00 AM - 01:00 PM', room: 'Hall 3', paperType: 'Theory', maxMarks: 75 },
      { code: 'USIT502', subject: 'Security in Computing', date: '2026-09-12', time: '10:00 AM - 01:00 PM', room: 'Hall 3', paperType: 'Theory', maxMarks: 75 },
      { code: 'USIT503', subject: 'Business Intelligence', date: '2026-09-15', time: '10:00 AM - 01:00 PM', room: 'Hall 3', paperType: 'Theory', maxMarks: 75 }
    ]
  });

  useEffect(() => {
    fetchTickets();
  }, [filterCourse, filterSemester, filterStatus]);

  const fetchTickets = async () => {
    try {
      setLoading(true);
      const queryParams = new URLSearchParams({
        course: filterCourse,
        semester: filterSemester,
        status: filterStatus,
        search: searchTerm
      }).toString();

      const res = await api.get(`/hall-tickets?${queryParams}`);
      setTickets(res.data || []);
      setLoading(false);
    } catch (err) {
      console.error('Error fetching tickets:', err);
      setLoading(false);
    }
  };

  const handleBatchSubmit = async (e) => {
    e.preventDefault();
    setGenerating(true);
    setMessage({ type: '', text: '' });

    try {
      const res = await api.post('/hall-tickets/generate-batch', batchForm);
      setMessage({ type: 'success', text: res.data.message || `Hall tickets generated & issued to all eligible ${batchForm.course} (${batchForm.semester}) students!` });
      setGenerating(false);
      fetchTickets();
    } catch (err) {
      setMessage({ type: 'danger', text: err.response?.data?.message || 'Error generating batch hall tickets.' });
      setGenerating(false);
    }
  };

  const handleIndivSubmit = async (e) => {
    e.preventDefault();
    setMessage({ type: '', text: '' });

    if (!indivForm.studentName.trim() || !indivForm.rollNo.trim()) {
      setMessage({ type: 'danger', text: 'Student Name and Roll Number are required.' });
      return;
    }

    try {
      if (editingTicket) {
        await api.put(`/hall-tickets/${editingTicket._id}`, indivForm);
        setMessage({ type: 'success', text: `Hall ticket updated for ${indivForm.studentName}!` });
      } else {
        await api.post('/hall-tickets/generate', indivForm);
        setMessage({ type: 'success', text: `Hall ticket generated for ${indivForm.studentName}!` });
      }
      resetIndivForm();
      fetchTickets();
    } catch (err) {
      setMessage({ type: 'danger', text: err.response?.data?.message || 'Error saving hall ticket.' });
    }
  };

  const handleToggleStatus = async (ticket) => {
    try {
      await api.patch(`/hall-tickets/${ticket._id}/publish`);
      setMessage({ type: 'success', text: `Publication status changed for ${ticket.studentName}'s hall ticket!` });
      fetchTickets();
    } catch (err) {
      setMessage({ type: 'danger', text: 'Failed to update publication status.' });
    }
  };

  const handleDeleteTicket = async (id, name) => {
    if (!window.confirm(`Are you sure you want to delete hall ticket for "${name}"?`)) return;
    try {
      await api.delete(`/hall-tickets/${id}`);
      setMessage({ type: 'success', text: `Hall ticket for ${name} removed.` });
      fetchTickets();
    } catch (err) {
      setMessage({ type: 'danger', text: 'Failed to delete hall ticket.' });
    }
  };

  const startEditIndiv = (ticket) => {
    setEditingTicket(ticket);
    setIndivForm({
      studentName: ticket.studentName || '',
      rollNo: ticket.rollNo || '',
      studentId: ticket.studentId || '',
      prn: ticket.prn || '',
      course: ticket.course || 'BSc IT',
      department: ticket.department || MASTER_DEPARTMENTS[0],
      semester: ticket.semester || 'Semester V',
      division: ticket.division || 'A',
      academicYear: ticket.academicYear || '2026-2027',
      dob: ticket.dob || '',
      email: ticket.email || '',
      phone: ticket.phone || '',
      examType: ticket.examType || 'Semester',
      examName: ticket.examName || 'B.Sc. IT Semester V Regular Examination',
      examSession: ticket.examSession || 'Winter 2026',
      examCenter: ticket.examCenter || 'N.B. Mehta Science College, Bordi',
      venue: ticket.venue || 'Main Academic Block, Hall 3',
      roomNo: ticket.roomNo || 'Hall 3',
      seatNo: ticket.seatNo || '',
      reportingTime: ticket.reportingTime || '09:30 AM',
      status: ticket.status || 'Published',
      schedule: ticket.schedule && ticket.schedule.length > 0 ? ticket.schedule : [
        { code: 'USIT501', subject: 'Software Quality Assurance', date: '2026-09-10', time: '10:00 AM - 01:00 PM', room: 'Hall 3', paperType: 'Theory', maxMarks: 75 }
      ]
    });
    setActiveTab('individual');
  };

  const resetIndivForm = () => {
    setEditingTicket(null);
    setIndivForm({
      studentName: '',
      rollNo: '',
      studentId: '',
      prn: '',
      course: 'BSc IT',
      department: MASTER_DEPARTMENTS[0],
      semester: 'Semester V',
      division: 'A',
      academicYear: '2026-2027',
      dob: '',
      email: '',
      phone: '',
      examType: 'Semester',
      examName: 'B.Sc. IT Semester V Regular Examination',
      examSession: 'Winter 2026',
      examCenter: 'N.B. Mehta Science College, Bordi',
      venue: 'Main Academic Block, Hall 3',
      roomNo: 'Hall 3',
      seatNo: '',
      reportingTime: '09:30 AM',
      status: 'Published',
      schedule: [
        { code: 'USIT501', subject: 'Software Quality Assurance', date: '2026-09-10', time: '10:00 AM - 01:00 PM', room: 'Hall 3', paperType: 'Theory', maxMarks: 75 },
        { code: 'USIT502', subject: 'Security in Computing', date: '2026-09-12', time: '10:00 AM - 01:00 PM', room: 'Hall 3', paperType: 'Theory', maxMarks: 75 }
      ]
    });
  };

  const handleScheduleChange = (idx, field, val) => {
    const updated = [...indivForm.schedule];
    updated[idx][field] = val;
    setIndivForm({ ...indivForm, schedule: updated });
  };

  const addScheduleRow = () => {
    setIndivForm({
      ...indivForm,
      schedule: [...indivForm.schedule, { code: '', subject: '', date: '2026-09-15', time: '10:00 AM - 01:00 PM', room: indivForm.roomNo || 'Hall 3', paperType: 'Theory', maxMarks: 75 }]
    });
  };

  const removeScheduleRow = (idx) => {
    setIndivForm({
      ...indivForm,
      schedule: indivForm.schedule.filter((_, i) => i !== idx)
    });
  };

  const filteredTickets = tickets.filter(t =>
    t.studentName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    t.rollNo?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    t.course?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <ExamLayout>
      <ExamPageHeader icon="🎟️" title="Official Candidate Hall Ticket Publisher" subtitle="Generate, edit, verify & publish official examination hall tickets" />

      {message.text && (
        <div className={`exam-badge ${message.type === 'success' ? 'exam-badge-success' : 'exam-badge-danger'}`} style={{ width: '100%', padding: '12px 18px', marginBottom: '20px', fontSize: '0.88rem', borderRadius: '12px' }}>
          {message.type === 'success' ? '✅' : '⚠️'} {message.text}
        </div>
      )}

      {/* Mode Switcher Tabs */}
      <div style={{ display: 'flex', gap: '10px', marginBottom: '20px' }}>
        <button
          onClick={() => { setActiveTab('batch'); resetIndivForm(); }}
          className={`exam-btn ${activeTab === 'batch' ? 'exam-btn-primary' : 'exam-btn-secondary'}`}
        >
          ⚡ Batch Generation Mode
        </button>
        <button
          onClick={() => { setActiveTab('individual'); }}
          className={`exam-btn ${activeTab === 'individual' ? 'exam-btn-primary' : 'exam-btn-secondary'}`}
        >
          ✍️ {editingTicket ? `Edit Ticket: ${editingTicket.studentName}` : 'Create Individual Hall Ticket'}
        </button>
      </div>

      {/* Mode 1: Batch Generator Form */}
      {activeTab === 'batch' && (
        <ExamCard title="🎟️ Batch Hall Ticket Generator & Publisher" style={{ borderTop: '4px solid #2563eb', marginBottom: '30px' }}>
          <form onSubmit={handleBatchSubmit}>
            <div className="exam-grid-3">
              <div className="exam-form-group">
                <label className="exam-label">Course / Program *</label>
                <select className="exam-select" value={batchForm.course} onChange={(e) => setBatchForm({ ...batchForm, course: e.target.value })}>
                  <option value="BSc IT">BSc IT</option>
                  <option value="BSc Computer Science">BSc Computer Science</option>
                  <option value="BCom Accounting">BCom Accounting</option>
                  <option value="BSc Microbiology">BSc Microbiology</option>
                </select>
              </div>
              <div className="exam-form-group">
                <label className="exam-label">Academic Department *</label>
                <select className="exam-select" value={batchForm.department} onChange={(e) => setBatchForm({ ...batchForm, department: e.target.value })}>
                  {MASTER_DEPARTMENTS.map((d, i) => <option key={i} value={d}>{d}</option>)}
                </select>
              </div>
              <div className="exam-form-group">
                <label className="exam-label">Semester *</label>
                <select className="exam-select" value={batchForm.semester} onChange={(e) => setBatchForm({ ...batchForm, semester: e.target.value })}>
                  <option value="Semester V">Semester V</option>
                  <option value="Semester VI">Semester VI</option>
                  <option value="Semester IV">Semester IV</option>
                  <option value="Semester III">Semester III</option>
                </select>
              </div>
            </div>

            <div className="exam-grid-3">
              <div className="exam-form-group">
                <label className="exam-label">Examination Name *</label>
                <input type="text" className="exam-input" value={batchForm.examName} onChange={(e) => setBatchForm({ ...batchForm, examName: e.target.value })} required />
              </div>
              <div className="exam-form-group">
                <label className="exam-label">Examination Type *</label>
                <select className="exam-select" value={batchForm.examType} onChange={(e) => setBatchForm({ ...batchForm, examType: e.target.value })}>
                  {EXAM_TYPES.map((t, i) => <option key={i} value={t}>{t}</option>)}
                </select>
              </div>
              <div className="exam-form-group">
                <label className="exam-label">Publication Status</label>
                <select className="exam-select" value={batchForm.status} onChange={(e) => setBatchForm({ ...batchForm, status: e.target.value })}>
                  <option value="Published">Published (Students Can View/Print)</option>
                  <option value="Generated">Generated (Internal Draft)</option>
                </select>
              </div>
            </div>

            <div className="exam-grid-2">
              <div className="exam-form-group">
                <label className="exam-label">Exam Center</label>
                <input type="text" className="exam-input" value={batchForm.examCenter} onChange={(e) => setBatchForm({ ...batchForm, examCenter: e.target.value })} />
              </div>
              <div className="exam-form-group">
                <label className="exam-label">Exam Hall / Venue & Room Number</label>
                <input type="text" className="exam-input" value={batchForm.venue} onChange={(e) => setBatchForm({ ...batchForm, venue: e.target.value, roomNo: e.target.value })} />
              </div>
            </div>

            <button type="submit" disabled={generating} className="exam-btn exam-btn-primary" style={{ marginTop: '10px' }}>
              {generating ? 'Generating Batch Tickets...' : '🚀 Batch Generate & Publish Hall Tickets'}
            </button>
          </form>
        </ExamCard>
      )}

      {/* Mode 2: Individual Creator / Editor Form */}
      {activeTab === 'individual' && (
        <ExamCard title={editingTicket ? `✏️ Edit Candidate Hall Ticket: ${editingTicket.studentName}` : '✍️ Create Individual Candidate Hall Ticket'} style={{ borderTop: '4px solid #16a34a', marginBottom: '30px' }}>
          <form onSubmit={handleIndivSubmit}>
            <h4 style={{ color: '#16a34a', marginBottom: '10px' }}>👤 Candidate Information</h4>
            <div className="exam-grid-3">
              <div className="exam-form-group">
                <label className="exam-label">Student Full Name *</label>
                <input type="text" className="exam-input" value={indivForm.studentName} onChange={(e) => setIndivForm({ ...indivForm, studentName: e.target.value })} required />
              </div>
              <div className="exam-form-group">
                <label className="exam-label">Roll Number *</label>
                <input type="text" className="exam-input" value={indivForm.rollNo} onChange={(e) => setIndivForm({ ...indivForm, rollNo: e.target.value })} required />
              </div>
              <div className="exam-form-group">
                <label className="exam-label">PRN / Enrollment Number</label>
                <input type="text" className="exam-input" value={indivForm.prn} onChange={(e) => setIndivForm({ ...indivForm, prn: e.target.value })} placeholder="Auto-generated if blank" />
              </div>
            </div>

            <div className="exam-grid-3">
              <div className="exam-form-group">
                <label className="exam-label">Course / Program *</label>
                <select className="exam-select" value={indivForm.course} onChange={(e) => setIndivForm({ ...indivForm, course: e.target.value })}>
                  <option value="BSc IT">BSc IT</option>
                  <option value="BSc Computer Science">BSc Computer Science</option>
                  <option value="BCom Accounting">BCom Accounting</option>
                </select>
              </div>
              <div className="exam-form-group">
                <label className="exam-label">Department *</label>
                <select className="exam-select" value={indivForm.department} onChange={(e) => setIndivForm({ ...indivForm, department: e.target.value })}>
                  {MASTER_DEPARTMENTS.map((d, i) => <option key={i} value={d}>{d}</option>)}
                </select>
              </div>
              <div className="exam-form-group">
                <label className="exam-label">Semester & Division</label>
                <select className="exam-select" value={indivForm.semester} onChange={(e) => setIndivForm({ ...indivForm, semester: e.target.value })}>
                  <option value="Semester V">Semester V</option>
                  <option value="Semester VI">Semester VI</option>
                  <option value="Semester IV">Semester IV</option>
                </select>
              </div>
            </div>

            <h4 style={{ color: '#2563eb', margin: '15px 0 10px' }}>📝 Examination & Venue Details</h4>
            <div className="exam-grid-3">
              <div className="exam-form-group">
                <label className="exam-label">Examination Name *</label>
                <input type="text" className="exam-input" value={indivForm.examName} onChange={(e) => setIndivForm({ ...indivForm, examName: e.target.value })} required />
              </div>
              <div className="exam-form-group">
                <label className="exam-label">Exam Type</label>
                <select className="exam-select" value={indivForm.examType} onChange={(e) => setIndivForm({ ...indivForm, examType: e.target.value })}>
                  {EXAM_TYPES.map((t, i) => <option key={i} value={t}>{t}</option>)}
                </select>
              </div>
              <div className="exam-form-group">
                <label className="exam-label">Seat Number & Room</label>
                <input type="text" className="exam-input" value={indivForm.seatNo} onChange={(e) => setIndivForm({ ...indivForm, seatNo: e.target.value })} placeholder="e.g. S-108" />
              </div>
            </div>

            <div className="exam-grid-2">
              <div className="exam-form-group">
                <label className="exam-label">Exam Center</label>
                <input type="text" className="exam-input" value={indivForm.examCenter} onChange={(e) => setIndivForm({ ...indivForm, examCenter: e.target.value })} />
              </div>
              <div className="exam-form-group">
                <label className="exam-label">Reporting Time</label>
                <input type="text" className="exam-input" value={indivForm.reportingTime} onChange={(e) => setIndivForm({ ...indivForm, reportingTime: e.target.value })} />
              </div>
            </div>

            {/* Subject Schedule Section */}
            <h4 style={{ color: '#7e22ce', margin: '15px 0 10px' }}>📅 Subject Timetable Schedule</h4>
            {indivForm.schedule.map((row, idx) => (
              <div key={idx} className="exam-grid-3" style={{ background: '#f8fafc', padding: '10px', borderRadius: '8px', marginBottom: '8px' }}>
                <input type="text" className="exam-input" placeholder="Code (e.g. USIT501)" value={row.code} onChange={(e) => handleScheduleChange(idx, 'code', e.target.value)} />
                <input type="text" className="exam-input" placeholder="Subject Name *" value={row.subject} onChange={(e) => handleScheduleChange(idx, 'subject', e.target.value)} required />
                <div style={{ display: 'flex', gap: '6px' }}>
                  <input type="date" className="exam-input" value={row.date} onChange={(e) => handleScheduleChange(idx, 'date', e.target.value)} required />
                  <button type="button" onClick={() => removeScheduleRow(idx)} className="exam-btn exam-btn-danger exam-btn-sm">🗑️</button>
                </div>
              </div>
            ))}
            <button type="button" onClick={addScheduleRow} className="exam-btn exam-btn-secondary exam-btn-sm" style={{ marginBottom: '15px' }}>
              ➕ Add Subject Row
            </button>

            <div style={{ display: 'flex', gap: '10px' }}>
              <button type="submit" className="exam-btn exam-btn-primary">
                💾 Save & Publish Hall Ticket
              </button>
              <button type="button" className="exam-btn exam-btn-secondary" onClick={() => { resetIndivForm(); setActiveTab('batch'); }}>
                Cancel
              </button>
            </div>
          </form>
        </ExamCard>
      )}

      {/* Live Ticket Roster Table */}
      <ExamCard
        title={`🎫 Generated Candidate Hall Tickets (${filteredTickets.length})`}
        extraHeader={
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            <select className="exam-select" value={filterCourse} onChange={(e) => setFilterCourse(e.target.value)} style={{ width: '130px', padding: '6px' }}>
              <option value="all">Course: All</option>
              <option value="BSc IT">BSc IT</option>
              <option value="BSc Computer Science">BSc CS</option>
              <option value="BCom Accounting">BCom</option>
            </select>
            <select className="exam-select" value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} style={{ width: '130px', padding: '6px' }}>
              <option value="all">Status: All</option>
              <option value="Published">Published</option>
              <option value="Draft">Draft</option>
              <option value="Generated">Generated</option>
            </select>
            <input
              type="text"
              className="exam-input"
              placeholder="🔍 Search name, roll..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{ width: '170px', padding: '6px' }}
            />
          </div>
        }
      >
        {loading ? (
          <Loading message="Loading candidate hall tickets..." />
        ) : (
          <div className="exam-table-responsive">
            <table className="exam-table">
              <thead>
                <tr>
                  <th>Roll No</th>
                  <th>Student Name</th>
                  <th>Course & Semester</th>
                  <th>Exam Name</th>
                  <th>Venue & Room</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredTickets.length > 0 ? (
                  filteredTickets.map((t) => (
                    <tr key={t._id}>
                      <td><strong>{t.rollNo}</strong></td>
                      <td>{t.studentName}</td>
                      <td>{t.course} ({t.semester})</td>
                      <td>{t.examName}</td>
                      <td><small>{t.venue || t.roomNo || 'Main Hall'}</small></td>
                      <td>
                        <button
                          onClick={() => handleToggleStatus(t)}
                          className={`exam-badge ${t.status === 'Published' ? 'exam-badge-success' : 'exam-badge-warning'}`}
                          style={{ cursor: 'pointer', border: 'none' }}
                        >
                          {t.status}
                        </button>
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: '4px' }}>
                          <button onClick={() => startEditIndiv(t)} className="exam-btn exam-btn-secondary exam-btn-sm">
                            ✏️ Edit
                          </button>
                          <button onClick={() => handleDeleteTicket(t._id, t.studentName)} className="exam-btn exam-btn-danger exam-btn-sm">
                            🗑️
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="7" style={{ textAlign: 'center', padding: '30px' }}>No hall tickets generated yet.</td>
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

export default HallTicketPublisher;
