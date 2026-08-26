import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../../context/AuthContext';
import TeacherLayout from '../../components/teacher/TeacherLayout';
import TeacherPageHeader from '../../components/teacher/TeacherPageHeader';
import TeacherCard from '../../components/teacher/TeacherCard';
import api from '../../services/api';
import Loading from '../../components/Loading';

const UploadResults = () => {
  const { user } = useContext(AuthContext);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);

  const [formData, setFormData] = useState({
    rollNo: '',
    studentName: '',
    subject: user?.subject || 'Web Technology',
    examType: 'Semester Internal',
    marks: '',
    totalMarks: '100'
  });

  const [selectedFile, setSelectedFile] = useState(null);
  const [message, setMessage] = useState({ type: '', text: '' });

  useEffect(() => {
    fetchStudents();
  }, []);

  const fetchStudents = async () => {
    try {
      const res = await api.get('/students');
      setStudents(res.data || []);
      if (res.data.length > 0) {
        setFormData(prev => ({
          ...prev,
          rollNo: res.data[0].rollNo,
          studentName: res.data[0].name
        }));
      }
      setLoading(false);
    } catch (err) {
      console.error('Error fetching students:', err);
      setLoading(false);
    }
  };

  const handleStudentSelect = (e) => {
    const selectedRoll = e.target.value;
    const selectedStudent = students.find(s => s.rollNo === selectedRoll);
    setFormData({
      ...formData,
      rollNo: selectedRoll,
      studentName: selectedStudent ? selectedStudent.name : ''
    });
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 10 * 1024 * 1024) {
        setMessage({ type: 'danger', text: 'Marksheet PDF size must be less than 10 MB.' });
        setSelectedFile(null);
        return;
      }
      setSelectedFile(file);
      setMessage({ type: '', text: '' });
    }
  };

  const calcMarks = Number(formData.marks) || 0;
  const calcTotal = Number(formData.totalMarks) || 100;
  const calcPercentage = calcTotal > 0 ? ((calcMarks / calcTotal) * 100).toFixed(1) : 0;
  const calcStatus = calcPercentage >= 40 ? 'Pass' : 'Fail';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage({ type: '', text: '' });

    if (!formData.rollNo || !formData.marks) {
      setMessage({ type: 'danger', text: 'Roll number and Marks are required' });
      return;
    }

    if (calcMarks < 0 || calcMarks > calcTotal) {
      setMessage({ type: 'danger', text: `Marks cannot be negative or exceed total marks (${calcTotal})` });
      return;
    }

    try {
      const data = new FormData();
      data.append('rollNo', formData.rollNo);
      data.append('studentName', formData.studentName);
      data.append('subject', formData.subject);
      data.append('examType', formData.examType);
      data.append('marks', formData.marks);
      data.append('totalMarks', formData.totalMarks);
      data.append('enteredBy', user?.name || 'Prof. Faculty');

      if (selectedFile) {
        data.append('file', selectedFile);
      }

      await api.post('/results', data, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      setMessage({ type: 'success', text: `Result for ${formData.studentName} (${formData.subject}) submitted to Exam Dept! Status: ${calcStatus}` });
      setFormData(prev => ({ ...prev, marks: '' }));
      setSelectedFile(null);
    } catch (err) {
      setMessage({ type: 'danger', text: err.response?.data?.message || 'Error saving result.' });
    }
  };

  return (
    <TeacherLayout>
      <TeacherPageHeader
        icon="📈"
        title="Upload Student Exam Results"
        subtitle="Upload internal exam marks & draft marksheets for Exam Dept review"
      />

      {message.text && (
        <div className={`teacher-badge ${message.type === 'success' ? 'teacher-badge-success' : 'teacher-badge-danger'}`} style={{ width: '100%', padding: '12px', marginBottom: '20px', fontSize: '0.88rem' }}>
          {message.type === 'success' ? '✅' : '⚠️'} {message.text}
        </div>
      )}

      <TeacherCard title="✍️ Marksheet Entry Form" style={{ maxWidth: '700px', margin: '0 auto 30px' }}>
        {loading ? (
          <Loading message="Loading students list..." />
        ) : (
          <form onSubmit={handleSubmit}>
            <div className="teacher-form-group">
              <label className="teacher-label">Select Student *</label>
              <select className="teacher-select" value={formData.rollNo} onChange={handleStudentSelect} required>
                {students.map(s => (
                  <option key={s._id} value={s.rollNo}>
                    {s.rollNo} - {s.name} ({s.course})
                  </option>
                ))}
              </select>
            </div>

            <div className="teacher-grid-2">
              <div className="teacher-form-group">
                <label className="teacher-label">Subject *</label>
                <select className="teacher-select" name="subject" value={formData.subject} onChange={handleChange} required>
                  <option value="Web Technology">Web Technology</option>
                  <option value="Advanced Web Development">Advanced Web Development</option>
                  <option value="Software Engineering">Software Engineering</option>
                  <option value="Database Systems">Database Systems</option>
                  <option value="Computer Networks">Computer Networks</option>
                </select>
              </div>
              <div className="teacher-form-group">
                <label className="teacher-label">Exam Type *</label>
                <select className="teacher-select" name="examType" value={formData.examType} onChange={handleChange} required>
                  <option value="Semester Internal">Semester Internal</option>
                  <option value="Practical Examination">Practical Examination</option>
                  <option value="Semester End Theory">Semester End Theory</option>
                </select>
              </div>
            </div>

            <div className="teacher-grid-2">
              <div className="teacher-form-group">
                <label className="teacher-label">Marks Obtained *</label>
                <input
                  type="number"
                  className="teacher-input"
                  name="marks"
                  placeholder="e.g. 85"
                  value={formData.marks}
                  onChange={handleChange}
                  min="0"
                  max={calcTotal}
                  required
                />
              </div>
              <div className="teacher-form-group">
                <label className="teacher-label">Total Marks</label>
                <input
                  type="number"
                  className="teacher-input"
                  name="totalMarks"
                  value={formData.totalMarks}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="teacher-form-group">
              <label className="teacher-label">Attach Marksheet Document / PDF (Max 10 MB)</label>
              <input type="file" className="teacher-input" accept=".pdf,.png,.jpg,.jpeg" onChange={handleFileChange} />
              {selectedFile && (
                <small style={{ color: '#059669', display: 'block', marginTop: '4px', fontWeight: 700 }}>
                  📎 Marksheet PDF: {selectedFile.name}
                </small>
              )}
            </div>

            {/* Realtime JS Calculation Preview */}
            <div style={{ background: '#f0fdf4', padding: '14px', borderRadius: '12px', margin: '18px 0', border: '1px solid #bbf7d0' }}>
              <p style={{ margin: 0, fontWeight: 700, color: '#334155', fontSize: '0.9rem' }}>
                Calculated Percentage: <strong style={{ color: '#0f172a' }}>{calcPercentage}%</strong> | Status: {' '}
                <span className={`teacher-badge ${calcStatus === 'Pass' ? 'teacher-badge-success' : 'teacher-badge-danger'}`}>
                  {calcStatus}
                </span>
              </p>
            </div>

            <button type="submit" className="teacher-btn teacher-btn-primary" style={{ marginTop: '10px' }}>
              💾 Submit Result to Exam Dept Queue
            </button>
          </form>
        )}
      </TeacherCard>
    </TeacherLayout>
  );
};

export default UploadResults;
