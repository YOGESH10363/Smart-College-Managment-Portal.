import React, { useState, useEffect } from 'react';
import OfficeLayout from '../../components/office/OfficeLayout';
import OfficePageHeader from '../../components/office/OfficePageHeader';
import OfficeCard from '../../components/office/OfficeCard';
import api from '../../services/api';
import Loading from '../../components/Loading';

const COMMON_DOCS = [
  'Aadhaar Card Copy',
  'Previous Semester Marksheet',
  'Fee Paid Challan Receipt',
  'Caste Certificate',
  'College ID Card Photo',
  'Income Certificate',
  'Leaving Certificate Copy'
];

const ApplicationWorkflow = () => {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  // Issue Certificate Modal State
  const [selectedApp, setSelectedApp] = useState(null);
  const [docFile, setDocFile] = useState(null);
  const [comment, setComment] = useState('');

  // Request Required Documents Modal State
  const [selectedDocApp, setSelectedDocApp] = useState(null);
  const [selectedDocs, setSelectedDocs] = useState([]);
  const [customDoc, setCustomDoc] = useState('');
  const [docInstructions, setDocInstructions] = useState('');
  const [submittingDocReq, setSubmittingDocReq] = useState(false);

  const [message, setMessage] = useState({ type: '', text: '' });

  useEffect(() => {
    fetchApplications();
  }, []);

  const fetchApplications = async () => {
    try {
      const res = await api.get('/applications');
      const list = Array.isArray(res.data) ? res.data : (res.data?.applications || []);
      setApplications(list);
      setLoading(false);
    } catch (err) {
      console.error('Error fetching applications:', err);
      setLoading(false);
    }
  };

  const handleStatusChange = async (id, status) => {
    try {
      await api.put(`/applications/${id}/status`, { status, officeComment: comment || `Status updated to ${status}` });
      setMessage({ type: 'success', text: `Application status updated to "${status}"!` });
      fetchApplications();
    } catch (err) {
      setMessage({ type: 'danger', text: 'Failed to update application status.' });
    }
  };

  const handleUploadDocument = async (e) => {
    e.preventDefault();
    if (!selectedApp || !docFile) return;

    try {
      const data = new FormData();
      data.append('file', docFile);
      data.append('comment', comment || 'Official document issued by Office Desk.');

      await api.post(`/applications/${selectedApp._id}/document`, data, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      setMessage({ type: 'success', text: `Official Certificate attached for ${selectedApp.studentName}!` });
      setSelectedApp(null);
      setDocFile(null);
      setComment('');
      fetchApplications();
    } catch (err) {
      setMessage({ type: 'danger', text: 'Error attaching official certificate PDF.' });
    }
  };

  const toggleDocSelection = (docName) => {
    if (selectedDocs.includes(docName)) {
      setSelectedDocs(selectedDocs.filter(d => d !== docName));
    } else {
      setSelectedDocs([...selectedDocs, docName]);
    }
  };

  const handleSendDocumentRequest = async (e) => {
    e.preventDefault();
    if (!selectedDocApp) return;

    let docList = [...selectedDocs];
    if (customDoc.trim()) {
      docList.push(customDoc.trim());
    }

    if (docList.length === 0) {
      setMessage({ type: 'danger', text: 'Please select or type at least one required document to send to the student.' });
      return;
    }

    setSubmittingDocReq(true);
    setMessage({ type: '', text: '' });

    try {
      const requiredDocsStr = docList.join(', ');
      await api.put(`/applications/${selectedDocApp._id}/request-documents`, {
        requiredDocumentsList: requiredDocsStr,
        officeComment: docInstructions || `Please upload the following required documents: ${requiredDocsStr}`,
        processedByName: 'Office Staff'
      });

      setMessage({ type: 'success', text: `Document requirement request (${requiredDocsStr}) sent to student (${selectedDocApp.studentName})!` });
      setSelectedDocApp(null);
      setSelectedDocs([]);
      setCustomDoc('');
      setDocInstructions('');
      setSubmittingDocReq(false);
      fetchApplications();
    } catch (err) {
      setMessage({ type: 'danger', text: 'Failed to send document requirement request.' });
      setSubmittingDocReq(false);
    }
  };

  return (
    <OfficeLayout>
      <OfficePageHeader icon="📄" title="Online Application Queue & Document Desk" subtitle="Review student certificate requests, request missing documents, approve & attach signed PDF documents" />

      {message.text && (
        <div className={`office-badge ${message.type === 'success' ? 'office-badge-success' : 'office-badge-danger'}`} style={{ width: '100%', padding: '12px', marginBottom: '20px', fontSize: '0.88rem', borderRadius: '10px' }}>
          {message.type === 'success' ? '✅' : '⚠️'} {message.text}
        </div>
      )}

      {/* Attach Certificate Document Box */}
      {selectedApp && (
        <OfficeCard title={`🎓 Issue Certificate: ${selectedApp.studentName} (${selectedApp.applicationId})`} style={{ background: '#f0fdf4', borderColor: '#bbf7d0', marginBottom: '24px' }}>
          <p style={{ margin: '5px 0' }}><strong>Application Type:</strong> {selectedApp.applicationType} | <strong>Subject:</strong> {selectedApp.subject}</p>

          <form onSubmit={handleUploadDocument} style={{ marginTop: '14px' }}>
            <div className="office-form-group">
              <label className="office-label">Attach Official Signed Document / Certificate PDF *</label>
              <input type="file" className="office-input" accept=".pdf,.doc,.docx" onChange={(e) => setDocFile(e.target.files[0])} required />
            </div>
            <div className="office-form-group">
              <label className="office-label">Office Remarks / Instructions for Student</label>
              <input type="text" className="office-input" placeholder="e.g. Official Bonafide Certificate issued." value={comment} onChange={(e) => setComment(e.target.value)} />
            </div>
            <div style={{ display: 'flex', gap: '10px', marginTop: '14px' }}>
              <button type="submit" className="office-btn office-btn-primary">🚀 Issue & Complete Certificate</button>
              <button type="button" className="office-btn office-btn-secondary" onClick={() => setSelectedApp(null)}>Cancel</button>
            </div>
          </form>
        </OfficeCard>
      )}

      {/* NEW: Request Required Documents Box (Office -> Student) */}
      {selectedDocApp && (
        <OfficeCard title={`📄 Request Required Documents: ${selectedDocApp.studentName} (${selectedDocApp.applicationId})`} style={{ background: '#fefce8', borderColor: '#fde68a', marginBottom: '24px' }}>
          <p style={{ margin: '5px 0', color: '#854d0e', fontSize: '0.9rem' }}>
            <strong>Application:</strong> {selectedDocApp.applicationType} ("{selectedDocApp.subject}") | <strong>Roll No:</strong> <code>{selectedDocApp.rollNo}</code>
          </p>

          <form onSubmit={handleSendDocumentRequest} style={{ marginTop: '14px' }}>
            <div className="office-form-group">
              <label className="office-label" style={{ color: '#854d0e' }}>Select Required Documents to Send to Student *</label>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '8px', background: '#ffffff', padding: '12px', borderRadius: '8px', border: '1px solid #fef08a' }}>
                {COMMON_DOCS.map((doc, idx) => (
                  <label key={idx} style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.86rem', color: '#334155', cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      checked={selectedDocs.includes(doc)}
                      onChange={() => toggleDocSelection(doc)}
                    />
                    <span>{doc}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="office-form-group">
              <label className="office-label">Other Custom Document Name (Optional)</label>
              <input
                type="text"
                className="office-input"
                placeholder="e.g. Caste Validity Certificate, Gap Certificate"
                value={customDoc}
                onChange={(e) => setCustomDoc(e.target.value)}
              />
            </div>

            <div className="office-form-group">
              <label className="office-label">Office Staff Instructions / Remarks for Student</label>
              <textarea
                className="office-textarea"
                rows="2"
                placeholder="e.g. Please upload clear scanned PDF of 4th semester marksheet with self-attestation."
                value={docInstructions}
                onChange={(e) => setDocInstructions(e.target.value)}
              />
            </div>

            <div style={{ display: 'flex', gap: '10px', marginTop: '14px' }}>
              <button type="submit" disabled={submittingDocReq} className="office-btn office-btn-primary" style={{ background: '#d97706' }}>
                {submittingDocReq ? 'Sending Request...' : '🚀 Send Document Request to Student'}
              </button>
              <button type="button" className="office-btn office-btn-secondary" onClick={() => setSelectedDocApp(null)}>Cancel</button>
            </div>
          </form>
        </OfficeCard>
      )}

      {/* Applications Queue Table */}
      <OfficeCard title={`📜 Applications Queue (${applications.length})`}>
        {loading ? (
          <Loading message="Loading applications queue..." />
        ) : (
          <div className="office-table-responsive">
            <table className="office-table">
              <thead>
                <tr>
                  <th>App ID</th>
                  <th>Student Name</th>
                  <th>Roll No</th>
                  <th>Type</th>
                  <th>Subject & Requirement</th>
                  <th>Student Document</th>
                  <th>Issued Certificate</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {applications.length > 0 ? (
                  applications.map((app) => (
                    <tr key={app._id}>
                      <td><strong>{app.applicationId}</strong></td>
                      <td>{app.studentName}</td>
                      <td>{app.rollNo}</td>
                      <td><span className="office-badge office-badge-info">{app.applicationType}</span></td>
                      <td>
                        <strong>{app.subject}</strong>
                        {app.requiredDocumentsList && (
                          <div style={{ fontSize: '0.78rem', color: '#b45309', background: '#fef3c7', padding: '4px 6px', borderRadius: '4px', marginTop: '4px' }}>
                            📁 Required Docs: {app.requiredDocumentsList}
                          </div>
                        )}
                      </td>
                      <td>
                        {app.fileUrl || app.studentAttachment?.fileUrl ? (
                          <a href={`http://localhost:5000${app.fileUrl || app.studentAttachment.fileUrl}`} target="_blank" rel="noopener noreferrer" className="office-btn office-btn-secondary office-btn-sm">
                            📄 View File
                          </a>
                        ) : (
                          <span style={{ color: '#94a3b8', fontSize: '0.8rem' }}>None</span>
                        )}
                      </td>
                      <td>
                        {app.officialDocument?.fileUrl ? (
                          <a href={`http://localhost:5000${app.officialDocument.fileUrl}`} target="_blank" rel="noopener noreferrer" className="office-btn office-btn-success office-btn-sm">
                            🎓 Issued PDF
                          </a>
                        ) : (
                          <button onClick={() => setSelectedApp(app)} className="office-btn office-btn-primary office-btn-sm">
                            ➕ Issue PDF
                          </button>
                        )}
                      </td>
                      <td>
                        <span className={`office-badge ${
                          app.status === 'Completed' ? 'office-badge-success' :
                          app.status === 'Correction Required' ? 'office-badge-danger' :
                          app.status === 'Approved' ? 'office-badge-info' : 'office-badge-warning'
                        }`}>
                          {app.status}
                        </span>
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
                          <button onClick={() => setSelectedDocApp(app)} className="office-btn office-btn-secondary office-btn-sm" style={{ borderColor: '#d97706', color: '#b45309' }} title="Request required documents from student">
                            📄 Request Docs
                          </button>
                          <button onClick={() => handleStatusChange(app._id, 'Approved')} className="office-btn office-btn-secondary office-btn-sm">
                            ✓ Approve
                          </button>
                          <button onClick={() => handleStatusChange(app._id, 'Completed')} className="office-btn office-btn-success office-btn-sm">
                            ✓ Complete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="9" style={{ textAlign: 'center', padding: '30px' }}>No applications in office queue.</td>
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

export default ApplicationWorkflow;
