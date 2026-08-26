import React, { useState, useEffect, useContext } from 'react';
import { Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import StudentLayout from '../components/student/StudentLayout';
import TeacherLayout from '../components/teacher/TeacherLayout';
import AdminLayout from '../components/admin/AdminLayout';
import OfficeLayout from '../components/office/OfficeLayout';
import LibrarianLayout from '../components/librarian/LibrarianLayout';
import ExamLayout from '../components/exam_dept/ExamLayout';
import StudentPageHeader from '../components/StudentPageHeader';
import StudentCard from '../components/student/StudentCard';
import ContactCard from '../components/ContactCard';
import api from '../services/api';
import Loading from '../components/Loading';

const ContactDirectory = () => {
  const { user } = useContext(AuthContext);
  const [contacts, setContacts] = useState([]);
  const [myHod, setMyHod] = useState(null);
  const [loading, setLoading] = useState(true);

  const [roleFilter, setRoleFilter] = useState('all');
  const [deptFilter, setDeptFilter] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchMyHOD();
    fetchContacts();
  }, [roleFilter, deptFilter, searchTerm]);

  const fetchMyHOD = async () => {
    try {
      const userDept = user?.department || 'Information Technology & Computer Science';
      const res = await api.get(`/contacts/my-hod?department=${userDept}`);
      if (res.data) {
        setMyHod(res.data);
      }
    } catch (err) {
      console.error('Error fetching My HOD contact:', err);
    }
  };

  const fetchContacts = async () => {
    try {
      setLoading(true);
      const queryParams = new URLSearchParams({
        role: roleFilter,
        department: deptFilter,
        search: searchTerm,
        userRole: user?.role || 'student'
      }).toString();

      const res = await api.get(`/contacts?${queryParams}`, {
        headers: { 'x-user-role': user?.role || 'student' }
      });

      setContacts(res.data || []);
      setLoading(false);
    } catch (err) {
      console.error('Error fetching contacts directory:', err);
      setLoading(false);
    }
  };

  const role = user?.role || 'student';

  const content = (
    <>
      <StudentPageHeader
        icon="📞"
        title="Campus Contact Directory"
        subtitle="Contact Teachers, Office Staff & Department Heads via Email, WhatsApp & Phone"
        extraAction={
          <Link to="/hod-contacts" className="student-btn student-btn-secondary">
            👨‍💼 All HOD Directory
          </Link>
        }
        hideBackBtn={role !== 'student' && role !== 'teacher'}
      />

      <StudentCard>
        {/* Priority My Department HOD Card */}
        {myHod && (
          <div className="student-card" style={{ background: '#fefce8', borderColor: '#fde68a', marginBottom: '20px' }}>
            <h3 style={{ color: '#b45309', margin: '0 0 10px', fontSize: '1.1rem', fontWeight: 800 }}>
              ⭐ My Department Head of Department (HOD) — {myHod.department}
            </h3>
            <ContactCard contact={myHod} />
          </div>
        )}

        {/* Search & Filter Bar */}
        <div className="student-grid-3" style={{ marginBottom: '20px' }}>
          <div className="student-form-group" style={{ margin: 0 }}>
            <label className="student-label">Search Contact</label>
            <input
              type="text"
              className="student-input"
              placeholder="🔍 Search name, department, subject..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="student-form-group" style={{ margin: 0 }}>
            <label className="student-label">Role Filter</label>
            <select className="student-select" value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)}>
              <option value="all">🌐 All Authorized Roles</option>
              <option value="teacher">👩‍🏫 Teaching Faculty</option>
              <option value="office">🏢 Office Staff</option>
              <option value="librarian">📚 Librarian</option>
              <option value="exam_department">📊 Exam Department</option>
              <option value="admin">🏛️ Executive Admin</option>
              {user?.role !== 'student' && <option value="student">🎓 Students</option>}
            </select>
          </div>

          <div className="student-form-group" style={{ margin: 0 }}>
            <label className="student-label">Department Filter</label>
            <select className="student-select" value={deptFilter} onChange={(e) => setDeptFilter(e.target.value)}>
              <option value="All">All Departments</option>
              <option value="Information Technology & Computer Science">IT & Computer Science</option>
              <option value="Microbiology">Microbiology</option>
              <option value="Commerce">Commerce</option>
              <option value="Physics">Physics</option>
              <option value="Chemistry">Chemistry</option>
              <option value="Mathematics">Mathematics</option>
            </select>
          </div>
        </div>

        {loading ? (
          <Loading message="Loading contact directory..." />
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '20px' }}>
            {contacts.length > 0 ? (
              contacts.map((contact) => (
                <ContactCard key={contact.id} contact={contact} />
              ))
            ) : (
              <div className="student-empty-box" style={{ gridColumn: '1 / -1' }}>
                <span className="student-empty-icon">📞</span>
                <p className="student-empty-text">No authorized college contacts found matching your query.</p>
              </div>
            )}
          </div>
        )}
      </StudentCard>
    </>
  );

  if (role === 'student') return <StudentLayout>{content}</StudentLayout>;
  if (role === 'teacher') return <TeacherLayout>{content}</TeacherLayout>;
  if (role === 'office') return <OfficeLayout>{content}</OfficeLayout>;
  if (role === 'librarian') return <LibrarianLayout>{content}</LibrarianLayout>;
  if (role === 'exam_department') return <ExamLayout>{content}</ExamLayout>;

  return <AdminLayout>{content}</AdminLayout>;
};

export default ContactDirectory;
