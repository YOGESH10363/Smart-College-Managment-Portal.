import React, { useState, useEffect } from 'react';
import OfficeLayout from '../../components/office/OfficeLayout';
import OfficePageHeader from '../../components/office/OfficePageHeader';
import OfficeCard from '../../components/office/OfficeCard';
import api from '../../services/api';
import Loading from '../../components/Loading';

const ConcessionManagement = () => {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState({ type: '', text: '' });

  // Filter States
  const [transportFilter, setTransportFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');

  // Selected Application Modal State
  const [selectedApp, setSelectedApp] = useState(null);
  const [validMonths, setValidMonths] = useState(3);
  const [officeRemark, setOfficeRemark] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Concession Letter Print View State
  const [printLetter, setPrintLetter] = useState(null);

  useEffect(() => {
    fetchConcessionApplications();
  }, [transportFilter, statusFilter, searchTerm]);

  const fetchConcessionApplications = async () => {
    try {
      setLoading(true);
      const queryParams = new URLSearchParams({
        transportType: transportFilter,
        status: statusFilter,
        search: searchTerm
      }).toString();

      const res = await api.get(`/applications/concession?${queryParams}`);
      setApplications(res.data || []);
      setLoading(false);
    } catch (err) {
      console.error('Error fetching concession applications:', err);
      setLoading(false);
    }
  };

  const handleApproveConcession = async (e) => {
    e.preventDefault();
    if (!selectedApp) return;

    setSubmitting(true);
    setMessage({ type: '', text: '' });

    try {
      const res = await api.put(`/applications/${selectedApp._id}/concession-approve`, {
        status: 'Approved',
        validUntilMonths: validMonths,
        officeComment: officeRemark || `Approved ${selectedApp.concessionDetails?.transportType || 'Transport'} Concession pass.`
      });

      setMessage({ type: 'success', text: res.data.message || `Concession approved for ${selectedApp.studentName}!` });
      setPrintLetter(res.data.application || selectedApp);
      setSelectedApp(null);
      setSubmitting(false);
      fetchConcessionApplications();
    } catch (err) {
      setMessage({ type: 'danger', text: 'Error approving concession application.' });
      setSubmitting(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <OfficeLayout>
      <OfficePageHeader
        icon="🚌"
        title="Transport Concession Management Desk"
        subtitle="Process Bus & Railway travel concession pass applications and issue official concession letters"
      />

      {message.text && (
        <div className={`office-badge ${message.type === 'success' ? 'office-badge-success' : 'office-badge-danger'}`} style={{ width: '100%', padding: '12px', marginBottom: '20px', fontSize: '0.88rem', borderRadius: '10px' }}>
          {message.type === 'success' ? '✅' : '⚠️'} {message.text}
        </div>
      )}

      {/* Approval Modal Box */}
      {selectedApp && (
        <OfficeCard title={`🎫 Approve Concession: ${selectedApp.studentName} (${selectedApp.applicationId})`} style={{ background: '#f0fdf4', borderColor: '#bbf7d0', marginBottom: '24px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '10px', fontSize: '0.88rem', background: '#ffffff', padding: '14px', borderRadius: '10px', border: '1px solid #e2e8f0', marginBottom: '16px' }}>
            <p style={{ margin: 0 }}><strong>Student:</strong> {selectedApp.studentName}</p>
            <p style={{ margin: 0 }}><strong>Roll No:</strong> <code>{selectedApp.rollNo}</code></p>
            <p style={{ margin: 0 }}><strong>Transport Type:</strong> <span className="office-badge office-badge-info">{selectedApp.concessionDetails?.transportType || selectedApp.applicationType}</span></p>
            <p style={{ margin: 0 }}><strong>Route / Stations:</strong> <strong>{selectedApp.concessionDetails?.fromStation || 'Bordi'} ➔ {selectedApp.concessionDetails?.toStation || 'Dahanu Road'}</strong></p>
            <p style={{ margin: 0 }}><strong>Pass Class / Depot:</strong> {selectedApp.concessionDetails?.passClass || selectedApp.concessionDetails?.routeDepot || 'Second Class'}</p>
          </div>

          <form onSubmit={handleApproveConcession}>
            <div className="office-grid-2">
              <div className="office-form-group">
                <label className="office-label">Validity Duration (Months)</label>
                <select className="office-select" value={validMonths} onChange={(e) => setValidMonths(Number(e.target.value))}>
                  <option value={1}>1 Month (Monthly Pass)</option>
                  <option value={3}>3 Months (Quarterly Pass)</option>
                  <option value={6}>6 Months (Half-Yearly Pass)</option>
                </select>
              </div>

              <div className="office-form-group">
                <label className="office-label">Office Remarks / Instructions</label>
                <input type="text" className="office-input" placeholder="e.g. Verified student identity & travel route." value={officeRemark} onChange={(e) => setOfficeRemark(e.target.value)} />
              </div>
            </div>

            <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
              <button type="submit" disabled={submitting} className="office-btn office-btn-primary">
                {submitting ? 'Generating Concession...' : '🚀 Approve & Generate Concession Letter'}
              </button>
              <button type="button" className="office-btn office-btn-secondary" onClick={() => setSelectedApp(null)}>
                Cancel
              </button>
            </div>
          </form>
        </OfficeCard>
      )}

      {/* Official Concession Letter Print View Modal (Module 2 - Feature 13) */}
      {printLetter && (
        <div style={{ background: '#ffffff', padding: '24px', borderRadius: '16px', border: '2px solid #2563eb', marginBottom: '24px', boxShadow: '0 10px 25px -5px rgba(0,0,0,0.1)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '2.5px solid #2563eb', paddingBottom: '12px', marginBottom: '16px' }}>
            <div>
              <h3 style={{ margin: 0, color: '#1e3a8a', fontSize: '1.3rem', fontWeight: 900 }}>
                🎫 OFFICIAL COLLEGE TRANSPORT CONCESSION LETTER
              </h3>
              <p style={{ margin: 0, fontSize: '0.84rem', color: '#64748b' }}>
                N.B. Mehta (Valwada) Science College, Bordi | Administrative Office Desk
              </p>
            </div>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button onClick={handlePrint} className="office-btn office-btn-primary">
                🖨️ Print Concession Letter
              </button>
              <button onClick={() => setPrintLetter(null)} className="office-btn office-btn-secondary">
                ✕ Close
              </button>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', fontSize: '0.9rem', color: '#334155', background: '#f8fafc', padding: '18px', borderRadius: '12px', border: '1px solid #e2e8f0', marginBottom: '16px', lineHeight: '1.8' }}>
            <p style={{ margin: 0 }}><strong>Concession Letter No:</strong> <code style={{ color: '#2563eb', fontWeight: 800 }}>{printLetter.concessionDetails?.concessionLetterNo || 'CONC-2026-90812'}</code></p>
            <p style={{ margin: 0 }}><strong>Issue Date:</strong> {new Date(printLetter.concessionDetails?.issueDate || Date.now()).toLocaleDateString('en-IN')}</p>

            <p style={{ margin: 0 }}><strong>Student Name:</strong> {printLetter.studentName}</p>
            <p style={{ margin: 0 }}><strong>Roll Number:</strong> <code>{printLetter.rollNo}</code></p>

            <p style={{ margin: 0 }}><strong>Course & Dept:</strong> {printLetter.course} ({printLetter.department || 'IT'})</p>
            <p style={{ margin: 0 }}><strong>Transport Type:</strong> <span className="office-badge office-badge-info">{printLetter.concessionDetails?.transportType || 'Railway'}</span></p>

            <p style={{ margin: 0 }}><strong>From Station / Stop:</strong> <strong>{printLetter.concessionDetails?.fromStation || 'Bordi'}</strong></p>
            <p style={{ margin: 0 }}><strong>To Station / Stop:</strong> <strong>{printLetter.concessionDetails?.toStation || 'Dahanu Road'}</strong></p>

            <p style={{ margin: 0 }}><strong>Travel Class / Depot:</strong> {printLetter.concessionDetails?.passClass || 'Second Class'}</p>
            <p style={{ margin: 0 }}><strong>Valid Until:</strong> <strong style={{ color: '#16a34a' }}>{printLetter.concessionDetails?.validUntil ? new Date(printLetter.concessionDetails.validUntil).toLocaleDateString('en-IN') : '2026-11-25'}</strong></p>

            <p style={{ margin: 0, gridColumn: '1 / -1', fontSize: '0.84rem', color: '#475569' }}>
              <strong>Official Purpose:</strong> Bona fide student commuting between residence and college for academic term.
            </p>
          </div>

          <div style={{ marginTop: '30px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', color: '#475569', fontSize: '0.82rem' }}>
            <div>
              <p style={{ margin: 0 }}>Issued under official seal of N.B. Mehta Science College, Bordi.</p>
              <p style={{ margin: 0 }}>Valid for presentation at Railway Ticket Counter / MSRTC Bus Depot.</p>
            </div>
            <div style={{ textAlign: 'center' }}>
              <div style={{ borderBottom: '1.5px dashed #94a3b8', width: '180px', marginBottom: '6px', color: '#2563eb', fontWeight: 800 }}>Office Administrative Desk</div>
              <strong>Authorized Signatory / Principal Seal</strong>
            </div>
          </div>
        </div>
      )}

      {/* Roster Table Card */}
      <OfficeCard
        title={`🎫 Transport Concession Applications Queue (${applications.length})`}
        extraHeader={
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <select className="office-select" value={transportFilter} onChange={(e) => setTransportFilter(e.target.value)} style={{ width: '140px', padding: '6px' }}>
              <option value="all">Transport: All</option>
              <option value="Bus">🚌 Bus Pass</option>
              <option value="Railway">🚆 Railway Pass</option>
            </select>

            <select className="office-select" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} style={{ width: '130px', padding: '6px' }}>
              <option value="all">Status: All</option>
              <option value="Pending">Pending</option>
              <option value="Approved">Approved</option>
              <option value="Rejected">Rejected</option>
            </select>

            <input
              type="text"
              className="office-input"
              placeholder="🔍 Search student, station..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{ width: '180px', padding: '6px' }}
            />
          </div>
        }
      >
        {loading ? (
          <Loading message="Loading concession applications..." />
        ) : (
          <div className="office-table-responsive">
            <table className="office-table">
              <thead>
                <tr>
                  <th>Roll No</th>
                  <th>Student Name</th>
                  <th>Transport</th>
                  <th>Route / Stations</th>
                  <th>Class / Depot</th>
                  <th>Submitted Date</th>
                  <th>Status</th>
                  <th>Concession Letter</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {applications.length > 0 ? (
                  applications.map((app) => (
                    <tr key={app._id}>
                      <td><strong>{app.rollNo}</strong></td>
                      <td>{app.studentName}</td>
                      <td><span className="office-badge office-badge-info">{app.concessionDetails?.transportType || 'Railway'}</span></td>
                      <td><strong>{app.concessionDetails?.fromStation || 'Bordi'} ➔ {app.concessionDetails?.toStation || 'Dahanu'}</strong></td>
                      <td><small>{app.concessionDetails?.passClass || app.concessionDetails?.routeDepot || 'Second Class'}</small></td>
                      <td>{new Date(app.createdAt).toLocaleDateString('en-IN')}</td>
                      <td>
                        <span className={`office-badge ${app.status === 'Approved' ? 'office-badge-success' : app.status === 'Rejected' ? 'office-badge-danger' : 'office-badge-warning'}`}>
                          {app.status}
                        </span>
                      </td>
                      <td>
                        {app.concessionDetails?.concessionLetterNo ? (
                          <button onClick={() => setPrintLetter(app)} className="office-btn office-btn-success office-btn-sm">
                            🎫 Letter #{app.concessionDetails.concessionLetterNo}
                          </button>
                        ) : (
                          <span style={{ color: '#94a3b8', fontSize: '0.8rem' }}>Pending</span>
                        )}
                      </td>
                      <td>
                        <button onClick={() => { setSelectedApp(app); setOfficeRemark(app.officeComment || ''); }} className="office-btn office-btn-primary office-btn-sm">
                          ✓ Approve
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="9" style={{ textAlign: 'center', padding: '30px' }}>No concession applications found.</td>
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

export default ConcessionManagement;
