import React, { useState, useEffect } from 'react';
import AdminLayout from '../../components/admin/AdminLayout';
import AdminPageHeader from '../../components/admin/AdminPageHeader';
import AdminCard from '../../components/admin/AdminCard';
import ContactCard from '../../components/ContactCard';
import api from '../../services/api';
import Loading from '../../components/Loading';

const TeachingStaffDirectory = () => {
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTeachers();
  }, []);

  const fetchTeachers = async () => {
    try {
      const res = await api.get('/teachers');
      setTeachers(res.data || []);
      setLoading(false);
    } catch (err) {
      console.error('Error fetching teaching staff:', err);
      setLoading(false);
    }
  };

  return (
    <AdminLayout>
      <AdminPageHeader icon="👩‍🏫" title="Teaching Faculty Directory" subtitle="All registered teaching staff across college departments" />

      <AdminCard title={`📚 Teaching Faculty Members (${teachers.length})`}>
        {loading ? (
          <Loading message="Loading faculty directory..." />
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '20px' }}>
            {teachers.map(t => (
              <ContactCard key={t._id} contact={{ id: t._id, name: t.name, role: 'teacher', department: t.department, subject: t.subject, email: t.email, phone: t.phone, employeeId: t.employeeId }} />
            ))}
          </div>
        )}
      </AdminCard>
    </AdminLayout>
  );
};

export default TeachingStaffDirectory;
