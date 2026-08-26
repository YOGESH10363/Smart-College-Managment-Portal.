import React, { useState, useEffect } from 'react';
import AdminLayout from '../../components/admin/AdminLayout';
import AdminPageHeader from '../../components/admin/AdminPageHeader';
import AdminCard from '../../components/admin/AdminCard';
import ContactCard from '../../components/ContactCard';
import api from '../../services/api';
import Loading from '../../components/Loading';

const NonTeachingStaffDirectory = () => {
  const [staff, setStaff] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStaff();
  }, []);

  const fetchStaff = async () => {
    try {
      const res = await api.get('/contacts?role=office');
      setStaff(res.data || []);
      setLoading(false);
    } catch (err) {
      console.error('Error fetching non-teaching staff:', err);
      setLoading(false);
    }
  };

  return (
    <AdminLayout>
      <AdminPageHeader icon="🏢" title="Non-Teaching Administrative Staff" subtitle="Office staff, librarians & administrative personnel directory" />

      <AdminCard title={`🏢 Non-Teaching Personnel (${staff.length})`}>
        {loading ? (
          <Loading message="Loading administrative staff..." />
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '20px' }}>
            {staff.map(s => (
              <ContactCard key={s.id} contact={s} />
            ))}
          </div>
        )}
      </AdminCard>
    </AdminLayout>
  );
};

export default NonTeachingStaffDirectory;
