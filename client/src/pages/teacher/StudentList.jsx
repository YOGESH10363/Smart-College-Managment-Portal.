import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../../context/AuthContext';
import TeacherLayout from '../../components/teacher/TeacherLayout';
import TeacherPageHeader from '../../components/teacher/TeacherPageHeader';
import TeacherCard from '../../components/teacher/TeacherCard';
import api from '../../services/api';
import Loading from '../../components/Loading';

const StudentList = () => {
  const { user } = useContext(AuthContext);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);

  const [formData, setFormData] = useState({
    name: '',
    rollNo: '',
    course: 'BSc IT',
    semester: 'Semester V',
    email: '',
    phone: '',
    department: 'Information Technology'
  });

  const [message, setMessage] = useState({ type: '', text: '' });

  useEffect(() => {
    fetchStudents();
  }, []);

  const fetchStudents = async () => {
    try {
      const res = await api.get('/students');
      setStudents(res.data || []);
      setLoading(false);
    } catch (err) {
      console.error('Error fetching students:', err);
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleAddStudent = async (e) => {
    e.preventDefault();
    setMessage({ type: '', text: '' });

    if (!formData.name || !formData.rollNo || !formData.email || !formData.phone) {
      setMessage({ type: 'danger', text: 'Name, Roll No, Email, and Phone are required.' });
      return;
    }

    try {
      const res = await api.post('/students', formData);
      setStudents([...students, res.data]);
      setMessage({ type: 'success', text: `Student "${res.data.name}" added successfully!` });
      resetForm();
    } catch (err) {
      setMessage({ type: 'danger', text: err.response?.data?.message || 'Error adding student.' });
    }
  };

  const handleUpdateStudent = async (e) => {
    e.preventDefault();
    setMessage({ type: '', text: '' });

    try {
      const res = await api.put(`/students/${editingStudent._id}`, formData);
      setStudents(students.map(s => s._id === editingStudent._id ? res.data : s));
      setMessage({ type: 'success', text: `Student "${res.data.name}" updated successfully!` });
      resetForm();
    } catch (err) {
      setMessage({ type: 'danger', text: 'Error updating student record.' });
    }
  };

  const handleDeleteStudent = async (id, name) => {
    if (!window.confirm(`Are you sure you want to delete student "${name}"?`)) return;

    try {
      await api.delete(`/students/${id}`);
      setStudents(students.filter(s => s._id !== id));
      setMessage({ type: 'success', text: `Student "${name}" deleted successfully.` });
    } catch (err) {
      setMessage({ type: 'danger', text: 'Error deleting student.' });
    }
  };

  const startEdit = (student) => {
    setEditingStudent(student);
    setFormData({
      name: student.name,
      rollNo: student.rollNo,
      course: student.course || 'BSc IT',
      semester: student.semester || 'Semester V',
      email: student.email,
      phone: student.phone,
      department: student.department || 'Information Technology'
    });
    setShowAddForm(true);
  };

  const resetForm = () => {
    setFormData({
      name: '',
      rollNo: '',
      course: 'BSc IT',
      semester: 'Semester V',
      email: '',
      phone: '',
      department: 'Information Technology'
    });
    setEditingStudent(null);
    setShowAddForm(false);
  };

  const filteredStudents = students.filter(s =>
    s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.rollNo.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <TeacherLayout>
      <TeacherPageHeader
        icon="👥"
        title="Student Roster & Management"
        subtitle="Manage department student records with full MERN CRUD functionality"
        extraAction={
          <button
            onClick={() => { resetForm(); setShowAddForm(!showAddForm); }}
            className={`teacher-btn ${showAddForm ? 'teacher-btn-secondary' : 'teacher-btn-success'}`}
          >
            {showAddForm ? '❌ Close Form' : '➕ Add New Student'}
          </button>
        }
      />

      {message.text && (
        <div className={`teacher-badge ${message.type === 'success' ? 'teacher-badge-success' : 'teacher-badge-danger'}`} style={{ width: '100%', padding: '12px', marginBottom: '20px', fontSize: '0.88rem' }}>
          {message.type === 'success' ? '✅' : '⚠️'} {message.text}
        </div>
      )}

      {/* Add / Edit Student Form */}
      {showAddForm && (
        <TeacherCard title={editingStudent ? `✏️ Edit Student: ${editingStudent.name}` : '➕ Add New Student Record'} style={{ borderTop: '4px solid #10b981' }}>
          <form onSubmit={editingStudent ? handleUpdateStudent : handleAddStudent}>
            <div className="teacher-grid-2">
              <div className="teacher-form-group">
                <label className="teacher-label">Full Name *</label>
                <input type="text" className="teacher-input" name="name" value={formData.name} onChange={handleInputChange} required />
              </div>
              <div className="teacher-form-group">
                <label className="teacher-label">Roll Number *</label>
                <input type="text" className="teacher-input" name="rollNo" value={formData.rollNo} onChange={handleInputChange} required />
              </div>
            </div>

            <div className="teacher-grid-2">
              <div className="teacher-form-group">
                <label className="teacher-label">Course</label>
                <input type="text" className="teacher-input" name="course" value={formData.course} onChange={handleInputChange} />
              </div>
              <div className="teacher-form-group">
                <label className="teacher-label">Semester</label>
                <input type="text" className="teacher-input" name="semester" value={formData.semester} onChange={handleInputChange} />
              </div>
            </div>

            <div className="teacher-grid-2">
              <div className="teacher-form-group">
                <label className="teacher-label">Email Address *</label>
                <input type="email" className="teacher-input" name="email" value={formData.email} onChange={handleInputChange} required />
              </div>
              <div className="teacher-form-group">
                <label className="teacher-label">Phone Number *</label>
                <input type="text" className="teacher-input" name="phone" value={formData.phone} onChange={handleInputChange} required />
              </div>
            </div>

            <div style={{ display: 'flex', gap: '10px', marginTop: '15px' }}>
              <button type="submit" className="teacher-btn teacher-btn-primary">
                {editingStudent ? 'Update Student Record' : 'Save Student to MongoDB'}
              </button>
              <button type="button" className="teacher-btn teacher-btn-secondary" onClick={resetForm}>
                Cancel
              </button>
            </div>
          </form>
        </TeacherCard>
      )}

      {/* Roster Table */}
      <TeacherCard
        title={`📋 Department Student Roster (${filteredStudents.length})`}
        extraHeader={
          <input
            type="text"
            className="teacher-input"
            placeholder="🔍 Search name, roll, email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{ width: '260px', padding: '6px 12px', fontSize: '0.82rem' }}
          />
        }
      >
        {loading ? (
          <Loading message="Loading students from MongoDB..." />
        ) : (
          <div className="teacher-table-responsive">
            <table className="teacher-table">
              <thead>
                <tr>
                  <th>Roll No</th>
                  <th>Student Name</th>
                  <th>Course Program</th>
                  <th>Semester</th>
                  <th>Email Address</th>
                  <th>Phone Number</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredStudents.length > 0 ? (
                  filteredStudents.map((s) => (
                    <tr key={s._id}>
                      <td><strong>{s.rollNo}</strong></td>
                      <td>{s.name}</td>
                      <td><span className="teacher-badge teacher-badge-purple">{s.course}</span></td>
                      <td>{s.semester || 'Sem V'}</td>
                      <td>{s.email}</td>
                      <td>{s.phone}</td>
                      <td>
                        <div style={{ display: 'flex', gap: '6px' }}>
                          <button
                            onClick={() => startEdit(s)}
                            className="teacher-btn teacher-btn-secondary teacher-btn-sm"
                          >
                            ✏️ Edit
                          </button>
                          <button
                            onClick={() => handleDeleteStudent(s._id, s.name)}
                            className="teacher-btn teacher-btn-danger teacher-btn-sm"
                          >
                            🗑️ Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="7" style={{ textAlign: 'center', padding: '30px' }}>
                      <div className="teacher-empty-box">
                        <span className="teacher-empty-icon">👥</span>
                        <p className="teacher-empty-text">No student records found matching your query.</p>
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

export default StudentList;
