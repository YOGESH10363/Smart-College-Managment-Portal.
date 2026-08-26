import React, { useState, useEffect } from 'react';
import AdminLayout from '../../components/admin/AdminLayout';
import AdminPageHeader from '../../components/admin/AdminPageHeader';
import AdminCard from '../../components/admin/AdminCard';
import api from '../../services/api';
import Loading from '../../components/Loading';

const AdminFees = () => {
  const [fees, setFees] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchFees();
  }, []);

  const fetchFees = async () => {
    try {
      const res = await api.get('/fees');
      setFees(res.data || []);
      setLoading(false);
    } catch (err) {
      console.error('Error fetching fees:', err);
      setLoading(false);
    }
  };

  return (
    <AdminLayout>
      <AdminPageHeader icon="💰" title="College Fee Statement Overview" subtitle="Executive oversight of student fee statements & outstanding dues" />

      <AdminCard title={`💳 Student Fee Records (${fees.length})`}>
        {loading ? (
          <Loading message="Loading fee records..." />
        ) : (
          <div className="admin-table-responsive">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Roll No</th>
                  <th>Student Name</th>
                  <th>Total Fees</th>
                  <th>Paid Amount</th>
                  <th>Pending Dues</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {fees.length > 0 ? (
                  fees.map((f) => (
                    <tr key={f._id}>
                      <td><strong>{f.rollNo}</strong></td>
                      <td>{f.studentName}</td>
                      <td>₹{(f.totalFees || 25000).toLocaleString()}</td>
                      <td><strong style={{ color: '#16a34a' }}>₹{(f.paidAmount || 0).toLocaleString()}</strong></td>
                      <td><strong style={{ color: f.pendingAmount > 0 ? '#dc2626' : '#16a34a' }}>₹{(f.pendingAmount || 0).toLocaleString()}</strong></td>
                      <td>
                        <span className={`admin-badge ${f.paymentStatus === 'Paid' ? 'admin-badge-success' : 'admin-badge-warning'}`}>
                          {f.paymentStatus}
                        </span>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="6" style={{ textAlign: 'center', padding: '30px' }}>No fee records found.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </AdminCard>
    </AdminLayout>
  );
};

export default AdminFees;
