import React, { useState, useEffect } from 'react';
import OfficeLayout from '../../components/office/OfficeLayout';
import OfficePageHeader from '../../components/office/OfficePageHeader';
import OfficeCard from '../../components/office/OfficeCard';
import ContactCard from '../../components/ContactCard';
import api from '../../services/api';
import Loading from '../../components/Loading';

const StaffManagement = () => {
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
      console.error('Error fetching office staff:', err);
      setLoading(false);
    }
  };

  return (
    <OfficeLayout>
      <OfficePageHeader icon="🏢" title="Administrative Office Personnel Directory" subtitle="Office staff, document clerks & administrative desk directory" />

      <OfficeCard title={`🏢 Office Personnel (${staff.length})`}>
        {loading ? (
          <Loading message="Loading office personnel..." />
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '20px' }}>
            {staff.map(s => (
              <ContactCard key={s.id} contact={s} />
            ))}
          </div>
        )}
      </OfficeCard>
    </OfficeLayout>
  );
};

export default StaffManagement;
