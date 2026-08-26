import React, { useState, useEffect } from 'react';
import AdminLayout from '../../components/admin/AdminLayout';
import AdminPageHeader from '../../components/admin/AdminPageHeader';
import AdminCard from '../../components/admin/AdminCard';
import api from '../../services/api';
import Loading from '../../components/Loading';

const AdminApplications = () => {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchApplications();
  }, []);

  const fetchApplications = async () => {
    try {
      const res = await api.get('/applications');
      setApplications(res.data || []);
      setLoading(false);
    } catch (err) {
      console.error('Error fetching applications:', err);
      setLoading(false);
    }
  };

  return (
    <AdminLayout>
      <AdminPageHeader icon="📄" title="Online Applications Registry" subtitle="Executive oversight of student document requests & certificate processing" />

      <AdminCard title={`📜 Submitted Applications (${applications.length})`}>
        {loading ? (
          <Loading message="Loading applications..." />
        ) : (
          <div className="admin-table-responsive">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>App ID</th>
                  <th>Student Name</th>
                  <th>Roll No</th>
                  <th>Type</th>
                  <th>Subject</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {applications.length > 0 ? (
                  applications.map((app) => (
                    <tr key={app._id}>
                      <td><strong>{app.applicationId}</strong></td>
                      <td>{app.studentName}</td>
                      <td>{app.rollNo}</td>
                      <td><span className="admin-badge admin-badge-purple">{app.applicationType}</span></td>
                      <td>{app.subject}</td>
                      <td>
                        <span className={`admin-badge ${app.status === 'Completed' ? 'admin-badge-success' : app.status === 'Approved' ? 'admin-badge-info' : 'admin-badge-warning'}`}>
                          {app.status}
                        </span>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="6" style={{ textAlign: 'center', padding: '30px' }}>No applications submitted yet.</td>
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

export default AdminApplications;
