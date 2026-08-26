import React, { useState, useEffect } from 'react';
import OfficeLayout from '../../components/office/OfficeLayout';
import OfficePageHeader from '../../components/office/OfficePageHeader';
import OfficeCard from '../../components/office/OfficeCard';
import StatCard from '../../components/StatCard';
import api from '../../services/api';
import Loading from '../../components/Loading';

const MASTER_DEPARTMENTS = [
  'Information Technology & Computer Science',
  'Microbiology',
  'Commerce',
  'Physics',
  'Chemistry',
  'Mathematics'
];

const SCHOLARSHIP_TYPES = [
  'Post-Matric Scholarship',
  'Government Scholarship',
  'Freeship',
  'EBC / Rajarshi Shahu Maharaj Scholarship',
  'Other'
];

const MahadbtManagement = () => {
  const [data, setData] = useState({
    summary: {
      totalEligible: 0,
      totalSubmitted: 0,
      pendingCount: 0,
      underVerification: 0,
      docsRequired: 0,
      verified: 0,
      approved: 0,
      rejected: 0
    },
    applications: []
  });

  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState({ type: '', text: '' });

  // Filter States
  const [searchTerm, setSearchTerm] = useState('');
  const [deptFilter, setDeptFilter] = useState('All');
  const [scholarshipFilter, setScholarshipFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  // Selected Application Modal State
  const [selectedApp, setSelectedApp] = useState(null);
  const [officeRemark, setOfficeRemark] = useState('');
  const [missingDocs, setMissingDocs] = useState('');
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    fetchMahadbtData();
  }, [searchTerm, deptFilter, scholarshipFilter, statusFilter]);

  const fetchMahadbtData = async () => {
    try {
      setLoading(true);
      const queryParams = new URLSearchParams({
        search: searchTerm,
        department: deptFilter,
        scholarshipType: scholarshipFilter,
        status: statusFilter
      }).toString();

      const res = await api.get(`/applications/mahadbt?${queryParams}`);
      setData(res.data || { summary: {}, applications: [] });
      setLoading(false);
    } catch (err) {
      console.error('Error fetching MAHADBT data:', err);
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (status) => {
    if (!selectedApp) return;
    setUpdating(true);
    setMessage({ type: '', text: '' });

    try {
      if (status === 'Correction Required' || status === 'Documents Required') {
        if (!missingDocs.trim()) {
          setMessage({ type: 'danger', text: 'Please specify missing document(s) for the student.' });
          setUpdating(false);
          return;
        }

        await api.put(`/applications/${selectedApp._id}/request-documents`, {
          requiredDocumentsList: missingDocs.trim(),
          officeComment: officeRemark || `MAHADBT Scholarship Document Verification: Please upload ${missingDocs.trim()}`,
          processedByName: 'Office Staff'
        });
      } else {
        await api.put(`/applications/${selectedApp._id}/status`, {
          status,
          comment: officeRemark || `MAHADBT Status updated to ${status}`,
          processedByName: 'Office Staff'
        });
      }

      setMessage({ type: 'success', text: `MAHADBT Application for ${selectedApp.studentName} updated to "${status}"!` });
      setSelectedApp(null);
      setOfficeRemark('');
      setMissingDocs('');
      setUpdating(false);
      fetchMahadbtData();
    } catch (err) {
      setMessage({ type: 'danger', text: 'Failed to update MAHADBT scholarship status.' });
      setUpdating(false);
    }
  };

  const { summary, applications } = data;

  return (
    <OfficeLayout>
      <OfficePageHeader
        icon="🎓"
        title="MAHADBT Scholarship Management Desk"
        subtitle="Track student MAHADBT scholarship applications, document verification, missing documents & approvals"
      />

      {/* Dynamic Summary Cards from MongoDB */}
      <div className="stats-grid" style={{ marginBottom: '20px' }}>
        <StatCard icon="👥" number={summary.totalEligible || 0} label="Total Students" color="#6366f1" />
        <StatCard icon="📜" number={summary.totalSubmitted || 0} label="Submitted Applications" color="#0d9488" />
        <StatCard icon="🔍" number={summary.underVerification || 0} label="Under Verification" color="#3b82f6" />
        <StatCard icon="⚠️" number={summary.docsRequired || 0} label="Documents Required" color="#f59e0b" />
        <StatCard icon="✅" number={summary.approved || summary.verified || 0} label="Verified & Approved" color="#10b981" />
      </div>

      {message.text && (
        <div className={`office-badge ${message.type === 'success' ? 'office-badge-success' : 'office-badge-danger'}`} style={{ width: '100%', padding: '12px', marginBottom: '20px', fontSize: '0.88rem', borderRadius: '10px' }}>
          {message.type === 'success' ? '✅' : '⚠️'} {message.text}
        </div>
      )}

      {/* Selected Application Verification Modal Box */}
      {selectedApp && (
        <OfficeCard title={`🔍 Verify MAHADBT Scholarship Application: ${selectedApp.studentName} (${selectedApp.applicationId})`} style={{ background: '#f8fafc', borderColor: '#cbd5e1', marginBottom: '24px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px', fontSize: '0.88rem', background: '#ffffff', padding: '14px', borderRadius: '10px', border: '1px solid #e2e8f0', marginBottom: '16px' }}>
            <p style={{ margin: 0 }}><strong>Student Name:</strong> {selectedApp.studentName}</p>
            <p style={{ margin: 0 }}><strong>Roll Number:</strong> <code>{selectedApp.rollNo}</code></p>
            <p style={{ margin: 0 }}><strong>Course & Dept:</strong> {selectedApp.course} ({selectedApp.department || 'IT'})</p>
            <p style={{ margin: 0 }}><strong>Scholarship Type:</strong> <span className="office-badge office-badge-info">{selectedApp.mahadbtDetails?.scholarshipType || selectedApp.applicationType}</span></p>
            <p style={{ margin: 0 }}><strong>Category:</strong> <span className="office-badge office-badge-purple">{selectedApp.mahadbtDetails?.category || 'OPEN'}</span></p>
            <p style={{ margin: 0 }}><strong>App Ref No:</strong> <code>{selectedApp.mahadbtDetails?.appRefNo || selectedApp.applicationId}</code></p>
            {selectedApp.studentAttachment?.fileUrl && (
              <p style={{ margin: 0, gridColumn: '1 / -1' }}>
                <strong>Attached Document File:</strong>{' '}
                <a href={`http://localhost:5000${selectedApp.studentAttachment.fileUrl}`} target="_blank" rel="noopener noreferrer" style={{ color: '#0d9488', fontWeight: 800 }}>
                  📄 View Submitted File ({selectedApp.studentAttachment.originalName})
                </a>
              </p>
            )}
          </div>

          <div className="office-form-group">
            <label className="office-label">Office Remarks / Instructions</label>
            <input type="text" className="office-input" placeholder="e.g. Caste certificate and income certificate verified." value={officeRemark} onChange={(e) => setOfficeRemark(e.target.value)} />
          </div>

          <div className="office-form-group">
            <label className="office-label">Missing Document List (If requesting documents from student)</label>
            <input type="text" className="office-input" placeholder="e.g. Current Income Certificate (2025-26) & Aadhaar Link" value={missingDocs} onChange={(e) => setMissingDocs(e.target.value)} />
          </div>

          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginTop: '14px' }}>
            <button onClick={() => handleUpdateStatus('Verified')} disabled={updating} className="office-btn office-btn-primary">
              ✓ Verify Application
            </button>
            <button onClick={() => handleUpdateStatus('Documents Required')} disabled={updating} className="office-btn office-btn-secondary" style={{ borderColor: '#d97706', color: '#b45309' }}>
              ⚠️ Request Missing Docs
            </button>
            <button onClick={() => handleUpdateStatus('Approved')} disabled={updating} className="office-btn office-btn-success">
              🚀 Approve Scholarship
            </button>
            <button onClick={() => handleUpdateStatus('Rejected')} disabled={updating} className="office-btn office-btn-danger">
              ✕ Reject Application
            </button>
            <button onClick={() => setSelectedApp(null)} className="office-btn office-btn-secondary">
              Cancel
            </button>
          </div>
        </OfficeCard>
      )}

      {/* Roster Table Card */}
      <OfficeCard
        title={`📋 MAHADBT Pending & Submitted Applications (${applications.length})`}
        extraHeader={
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <select className="office-select" value={scholarshipFilter} onChange={(e) => setScholarshipFilter(e.target.value)} style={{ width: '150px', padding: '6px' }}>
              <option value="all">Scholarship: All</option>
              {SCHOLARSHIP_TYPES.map((t, i) => <option key={i} value={t}>{t}</option>)}
            </select>

            <select className="office-select" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} style={{ width: '130px', padding: '6px' }}>
              <option value="all">Status: All</option>
              <option value="Pending">Pending</option>
              <option value="Under Verification">Under Verification</option>
              <option value="Correction Required">Docs Required</option>
              <option value="Verified">Verified</option>
              <option value="Approved">Approved</option>
              <option value="Rejected">Rejected</option>
            </select>

            <input
              type="text"
              className="office-input"
              placeholder="🔍 Search name, roll..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{ width: '170px', padding: '6px' }}
            />
          </div>
        }
      >
        {loading ? (
          <Loading message="Loading MAHADBT scholarship roster..." />
        ) : (
          <div className="office-table-responsive">
            <table className="office-table">
              <thead>
                <tr>
                  <th>Roll No</th>
                  <th>Student Name</th>
                  <th>Course & Dept</th>
                  <th>Scholarship Type</th>
                  <th>Ref No</th>
                  <th>Submitted Document</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {applications.length > 0 ? (
                  applications.map((app) => (
                    <tr key={app._id}>
                      <td><strong>{app.rollNo}</strong></td>
                      <td>{app.studentName}</td>
                      <td>{app.course}</td>
                      <td><span className="office-badge office-badge-info">{app.mahadbtDetails?.scholarshipType || app.applicationType}</span></td>
                      <td><code>{app.mahadbtDetails?.appRefNo || app.applicationId}</code></td>
                      <td>
                        {app.studentAttachment?.fileUrl ? (
                          <a href={`http://localhost:5000${app.studentAttachment.fileUrl}`} target="_blank" rel="noopener noreferrer" className="office-btn office-btn-secondary office-btn-sm">
                            📄 View File
                          </a>
                        ) : (
                          <span style={{ color: '#94a3b8', fontSize: '0.8rem' }}>None</span>
                        )}
                      </td>
                      <td>
                        <span className={`office-badge ${
                          app.status === 'Approved' || app.status === 'Verified' ? 'office-badge-success' :
                          app.status === 'Correction Required' ? 'office-badge-danger' :
                          app.status === 'Under Verification' ? 'office-badge-info' : 'office-badge-warning'
                        }`}>
                          {app.status}
                        </span>
                      </td>
                      <td>
                        <button onClick={() => { setSelectedApp(app); setOfficeRemark(app.officeComment || ''); setMissingDocs(app.requiredDocumentsList || ''); }} className="office-btn office-btn-primary office-btn-sm">
                          🔍 Verify
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="8" style={{ textAlign: 'center', padding: '30px' }}>No MAHADBT scholarship applications matching criteria.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </OfficeCard>
    </OfficeLayout>
  );
};

export default MahadbtManagement;
