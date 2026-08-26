import React, { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import StudentLayout from '../../components/student/StudentLayout';
import TeacherLayout from '../../components/teacher/TeacherLayout';
import AdminLayout from '../../components/admin/AdminLayout';
import OfficeLayout from '../../components/office/OfficeLayout';
import LibrarianLayout from '../../components/librarian/LibrarianLayout';
import ExamLayout from '../../components/exam_dept/ExamLayout';
import AdminPageHeader from '../../components/admin/AdminPageHeader';
import ContactCard from '../../components/ContactCard';
import api from '../../services/api';
import Loading from '../../components/Loading';

const HODContactsDirectory = () => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const [hods, setHods] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchHODs();
  }, []);

  const fetchHODs = async () => {
    try {
      const res = await api.get('/contacts/hods');
      setHods(res.data || []);
      setLoading(false);
    } catch (err) {
      console.error('Error fetching HODs:', err);
      setLoading(false);
    }
  };

  const handleBackToContacts = () => {
    navigate('/contacts');
  };

  const content = (
    <div style={{ padding: '10px 0' }}>
      <AdminPageHeader
        icon="👨‍💼"
        title="Department Heads (HOD) Directory"
        subtitle="Direct contact channels for all Department Heads across campus"
        extraAction={
          <button onClick={handleBackToContacts} className="admin-btn admin-btn-secondary">
            ⬅️ Back to Contact Directory
          </button>
        }
      />

      <div style={{ background: '#ffffff', padding: '24px', borderRadius: '16px', border: '1px solid #e2e8f0', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)' }}>
        <h3 style={{ color: '#1e1b4b', marginBottom: '20px', fontSize: '1.15rem', fontWeight: 800 }}>
          ⭐ Department Heads Roster ({hods.length})
        </h3>
        {loading ? (
          <Loading message="Loading HOD directory..." />
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '20px' }}>
            {hods.length > 0 ? (
              hods.map(h => (
                <ContactCard key={h.id || h._id} contact={h} />
              ))
            ) : (
              <p style={{ textAlign: 'center', color: '#64748b', padding: '30px', gridColumn: '1 / -1' }}>
                No HOD contacts registered in directory.
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );

  const role = user?.role || 'student';
  if (role === 'student') return <StudentLayout>{content}</StudentLayout>;
  if (role === 'teacher') return <TeacherLayout>{content}</TeacherLayout>;
  if (role === 'office') return <OfficeLayout>{content}</OfficeLayout>;
  if (role === 'librarian') return <LibrarianLayout>{content}</LibrarianLayout>;
  if (role === 'exam_department') return <ExamLayout>{content}</ExamLayout>;

  return <AdminLayout>{content}</AdminLayout>;
};

export default HODContactsDirectory;
