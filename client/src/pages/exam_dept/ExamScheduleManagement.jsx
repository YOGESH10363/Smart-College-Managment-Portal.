import React, { useState, useEffect } from 'react';
import ExamLayout from '../../components/exam_dept/ExamLayout';
import ExamPageHeader from '../../components/exam_dept/ExamPageHeader';
import ExamCard from '../../components/exam_dept/ExamCard';
import api from '../../services/api';
import Loading from '../../components/Loading';

const ExamScheduleManagement = () => {
  const [exams, setExams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({
    title: '',
    examType: 'Semester End Theory',
    subject: '',
    date: '',
    time: '10:00 AM - 01:00 PM',
    room: 'Hall 3'
  });
  const [message, setMessage] = useState({ type: '', text: '' });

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

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage({ type: '', text: '' });

    if (!formData.title || !formData.subject || !formData.date) {
      setMessage({ type: 'danger', text: 'Title, Subject and Date are required.' });
      return;
    }

    try {
      const res = await api.post('/exams', formData);
      setExams([...exams, res.data]);
      setMessage({ type: 'success', text: `Exam schedule "${formData.title}" created successfully!` });
      setFormData({
        title: '',
        examType: 'Semester End Theory',
        subject: '',
        date: '',
        time: '10:00 AM - 01:00 PM',
        room: 'Hall 3'
      });
    } catch (err) {
      setMessage({ type: 'danger', text: 'Error creating exam schedule.' });
    }
  };

  return (
    <ExamLayout>
      <ExamPageHeader icon="🗓️" title="Exam Timetable & Schedules" subtitle="Schedule Internal, Semester End, Practical & ATKT examinations" />

      {message.text && (
        <div className={`exam-badge ${message.type === 'success' ? 'exam-badge-success' : 'exam-badge-danger'}`} style={{ width: '100%', padding: '12px', marginBottom: '20px', fontSize: '0.88rem' }}>
          {message.type === 'success' ? '✅' : '⚠️'} {message.text}
        </div>
      )}

      <ExamCard title="✍️ Create New Exam Schedule">
        <form onSubmit={handleSubmit}>
          <div className="exam-grid-2">
            <div className="exam-form-group">
              <label className="exam-label">Exam Schedule Title *</label>
              <input type="text" className="exam-input" placeholder="e.g. Winter 2026 Semester V Final Theory" value={formData.title} onChange={(e) => setFormData({ ...formData, title: e.target.value })} required />
            </div>
            <div className="exam-form-group">
              <label className="exam-label">Exam Category *</label>
              <select className="exam-select" value={formData.examType} onChange={(e) => setFormData({ ...formData, examType: e.target.value })}>
                <option value="Semester End Theory">Semester End Theory</option>
                <option value="Semester Internal">Semester Internal</option>
                <option value="Practical Examination">Practical Examination</option>
                <option value="ATKT Examination">ATKT Examination</option>
              </select>
            </div>
          </div>

          <div className="exam-grid-3">
            <div className="exam-form-group">
              <label className="exam-label">Subject *</label>
              <input type="text" className="exam-input" placeholder="e.g. Advanced Web Development" value={formData.subject} onChange={(e) => setFormData({ ...formData, subject: e.target.value })} required />
            </div>
            <div className="exam-form-group">
              <label className="exam-label">Exam Date *</label>
              <input type="date" className="exam-input" value={formData.date} onChange={(e) => setFormData({ ...formData, date: e.target.value })} required />
            </div>
            <div className="exam-form-group">
              <label className="exam-label">Venue / Hall</label>
              <input type="text" className="exam-input" value={formData.room} onChange={(e) => setFormData({ ...formData, room: e.target.value })} />
            </div>
          </div>

          <button type="submit" className="exam-btn exam-btn-primary" style={{ marginTop: '10px' }}>
            📅 Publish Exam Schedule
          </button>
        </form>
      </ExamCard>

      <ExamCard title={`📋 Scheduled Examinations (${exams.length})`}>
        {loading ? (
          <Loading message="Loading exam schedule..." />
        ) : (
          <div className="exam-table-responsive">
            <table className="exam-table">
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Category</th>
                  <th>Subject</th>
                  <th>Date</th>
                  <th>Time Slot</th>
                  <th>Venue</th>
                </tr>
              </thead>
              <tbody>
                {exams.length > 0 ? (
                  exams.map((e) => (
                    <tr key={e._id}>
                      <td><strong>{e.title}</strong></td>
                      <td><span className="exam-badge exam-badge-blue">{e.examType}</span></td>
                      <td>{e.subject}</td>
                      <td><strong>{e.date}</strong></td>
                      <td>{e.time}</td>
                      <td><span className="exam-badge exam-badge-info">{e.room}</span></td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="6" style={{ textAlign: 'center', padding: '30px' }}>No exam schedules created yet.</td>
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

export default ExamScheduleManagement;
