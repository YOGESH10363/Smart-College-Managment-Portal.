import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../../context/AuthContext';
import StudentLayout from '../../components/student/StudentLayout';
import StudentPageHeader from '../../components/StudentPageHeader';
import StudentCard from '../../components/student/StudentCard';
import api from '../../services/api';
import Loading from '../../components/Loading';

const OnlineApplications = () => {
  const { user } = useContext(AuthContext);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  const [formData, setFormData] = useState({
    applicationType: 'Bonafide Certificate',
    recipientRole: 'office',
    subject: '',
    description: '',
    priority: 'Normal',
    requiredDate: ''
  });

  const [selectedFile, setSelectedFile] = useState(null);
  const [resubmitApp, setResubmitApp] = useState(null);
  const [resubmitFile, setResubmitFile] = useState(null);
  const [resubmitDesc, setResubmitDesc] = useState('');

  const [message, setMessage] = useState({ type: '', text: '' });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchApplications();
  }, [user]);

  const fetchApplications = async () => {
    try {
      const rollNoParam = user?.rollNo || 'IT-101';
      const res = await api.get(`/applications/student/${rollNoParam}`);
      setApplications(res.data || []);
      setLoading(false);
    } catch (err) {
      console.error('Error fetching applications:', err);
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 10 * 1024 * 1024) {
        setMessage({ type: 'danger', text: 'Attachment size must be less than 10 MB.' });
        setSelectedFile(null);
        return;
      }
      setSelectedFile(file);
      setMessage({ type: '', text: '' });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage({ type: '', text: '' });

    if (!formData.subject.trim() || !formData.description.trim()) {
      setMessage({ type: 'danger', text: 'Subject and Description are required.' });
      return;
    }

    setSubmitting(true);
    try {
      const data = new FormData();
      data.append('rollNo', user?.rollNo || 'IT-101');
      data.append('studentName', user?.name || 'Student');
      data.append('course', user?.course || 'BSc IT');
      data.append('applicationType', formData.applicationType);
      data.append('recipientRole', formData.recipientRole);
      data.append('subject', formData.subject);
      data.append('description', formData.description);
      data.append('priority', formData.priority);
      data.append('requiredDate', formData.requiredDate || new Date().toISOString().split('T')[0]);

      if (selectedFile) {
        data.append('file', selectedFile);
      }

      await api.post('/applications', data, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      setMessage({ type: 'success', text: 'Application submitted successfully to Office Desk!' });
      setFormData({
        applicationType: 'Bonafide Certificate',
        recipientRole: 'office',
        subject: '',
        description: '',
        priority: 'Normal',
        requiredDate: ''
      });
      setSelectedFile(null);
      setSubmitting(false);
      fetchApplications();
    } catch (err) {
      setMessage({ type: 'danger', text: 'Failed to submit application. Try again.' });
      setSubmitting(false);
    }
  };

  const handleResubmitSubmit = async (e) => {
    e.preventDefault();
    if (!resubmitApp) return;

    setSubmitting(true);
    try {
      const data = new FormData();
      data.append('description', resubmitDesc || `Uploaded requested document: ${resubmitApp.requiredDocumentsList || resubmitApp.correctionReason}`);
      if (resubmitFile) {
        data.append('file', resubmitFile);
      }

      await api.post(`/applications/${resubmitApp._id}/resubmit`, data, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      setMessage({ type: 'success', text: `Requested document uploaded & application #${resubmitApp.applicationId} resubmitted for Office review!` });
      setResubmitApp(null);
      setResubmitFile(null);
      setResubmitDesc('');
      setSubmitting(false);
      fetchApplications();
    } catch (err) {
      setMessage({ type: 'danger', text: 'Failed to resubmit application.' });
      setSubmitting(false);
    }
  };

  return (
    <StudentLayout>
      <StudentPageHeader
        icon="📄"
        title="Online Applications"
        subtitle="Submit requests for Bonafide, LC, Fee & document certificates"
      />

      {message.text && (
        <div className={`student-badge ${message.type === 'success' ? 'student-badge-success' : 'student-badge-danger'}`} style={{ width: '100%', padding: '12px', marginBottom: '20px', fontSize: '0.88rem' }}>
          {message.type === 'success' ? '✅' : '⚠️'} {message.text}
        </div>
      )}

      {/* Upload Requested Document / Resubmission Modal Box */}
      {resubmitApp && (
        <StudentCard style={{ background: '#fffbe8', borderColor: '#fde68a', marginBottom: '24px' }}>
          <h3 style={{ color: '#b45309', marginBottom: '10px' }}>📁 Upload Requested Document: #{resubmitApp.applicationId}</h3>
          <div style={{ background: '#ffffff', padding: '12px', borderRadius: '8px', border: '1px solid #fef08a', marginBottom: '14px' }}>
            <p style={{ margin: 0, color: '#92400e', fontWeight: 800 }}>📄 Required Document(s) Requested by Office Staff:</p>
            <p style={{ margin: '4px 0 0', color: '#b45309', fontSize: '0.92rem' }}>
              {resubmitApp.requiredDocumentsList || resubmitApp.correctionReason || 'Please attach supporting certificate file.'}
            </p>
            {resubmitApp.officeComment && (
              <p style={{ margin: '4px 0 0', color: '#78350f', fontSize: '0.82rem' }}>
                Office Remark: {resubmitApp.officeComment}
              </p>
            )}
          </div>

          <form onSubmit={handleResubmitSubmit}>
            <div className="student-form-group">
              <label className="student-label">Attach Requested Document File (PDF, DOCX, JPG, PNG - Max 10 MB) *</label>
              <input type="file" className="student-input" accept=".pdf,.doc,.docx,.jpg,.png" onChange={(e) => setResubmitFile(e.target.files[0])} required />
            </div>
            <div className="student-form-group">
              <label className="student-label">Additional Message / Note for Office Staff</label>
              <textarea className="student-textarea" rows="2" placeholder="e.g. Attached clear PDF scan of Aadhaar Card and 4th semester marksheet as requested." value={resubmitDesc} onChange={(e) => setResubmitDesc(e.target.value)} />
            </div>
            <div style={{ display: 'flex', gap: '10px', marginTop: '14px' }}>
              <button type="submit" disabled={submitting} className="student-btn student-btn-primary">
                {submitting ? 'Uploading & Submitting...' : '🚀 Upload Document & Submit to Office'}
              </button>
              <button type="button" className="student-btn student-btn-secondary" onClick={() => setResubmitApp(null)}>Cancel</button>
            </div>
          </form>
        </StudentCard>
      )}

      {/* Submit Application Form */}
      <StudentCard title="✍️ Submit New Certificate / Document Request">
        <form onSubmit={handleSubmit}>
          <div className="student-grid-3">
            <div className="student-form-group">
              <label className="student-label">Application Type *</label>
              <select name="applicationType" className="student-select" value={formData.applicationType} onChange={handleInputChange} required>
                <option value="Bonafide Certificate">Bonafide Certificate</option>
                <option value="Leaving Certificate">Leaving Certificate (LC)</option>
                <option value="Transfer Certificate">Transfer Certificate</option>
                <option value="Character Certificate">Character Certificate</option>
                <option value="Fee Concession">Fee Concession Request</option>
                <option value="Fee Certificate">Fee Certificate / Receipt Request</option>
                <option value="Transcript Request">Academic Transcripts</option>
                <option value="Migration Certificate">Migration Certificate</option>
                <option value="Other">Other Certificate / Document</option>
              </select>
            </div>

            <div className="student-form-group">
              <label className="student-label">Priority Level</label>
              <select name="priority" className="student-select" value={formData.priority} onChange={handleInputChange}>
                <option value="Low">Low</option>
                <option value="Normal">Normal</option>
                <option value="High">High</option>
                <option value="Urgent">Urgent</option>
              </select>
            </div>

            <div className="student-form-group">
              <label className="student-label">Required By Date</label>
              <input type="date" className="student-input" name="requiredDate" value={formData.requiredDate} onChange={handleInputChange} />
            </div>
          </div>

          <div className="student-form-group">
            <label className="student-label">Subject / Purpose Heading *</label>
            <input type="text" className="student-input" name="subject" placeholder="e.g. Bonafide Certificate for Bus Pass / Bank Loan" value={formData.subject} onChange={handleInputChange} required />
          </div>

          <div className="student-form-group">
            <label className="student-label">Attach Supporting Document (Optional, Max 10 MB)</label>
            <input type="file" className="student-input" accept=".pdf,.doc,.docx,.jpg,.png" onChange={handleFileChange} />
            {selectedFile && (
              <small style={{ color: '#7e22ce', display: 'block', marginTop: '4px', fontWeight: 700 }}>
                📎 Supporting File Attached: {selectedFile.name}
              </small>
            )}
          </div>

          <div className="student-form-group">
            <label className="student-label">Detailed Justification / Description *</label>
            <textarea rows="3" className="student-textarea" name="description" placeholder="Provide details..." value={formData.description} onChange={handleInputChange} required />
          </div>

          <button type="submit" disabled={submitting} className="student-btn student-btn-primary" style={{ marginTop: '10px' }}>
            {submitting ? 'Submitting Application...' : '🚀 Submit Application to Office'}
          </button>
        </form>
      </StudentCard>

      {/* Application History Table */}
      <StudentCard title={`📜 Submitted Applications (${applications.length})`}>
        {loading ? (
          <Loading message="Loading application status..." />
        ) : (
          <div className="student-table-responsive">
            <table className="student-table">
              <thead>
                <tr>
                  <th>App ID</th>
                  <th>Type</th>
                  <th>Subject</th>
                  <th>Office Remark / Required Docs</th>
                  <th>Issued Certificate</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {applications.length > 0 ? (
                  applications.map((app) => (
                    <tr key={app._id}>
                      <td><strong>{app.applicationId}</strong></td>
                      <td><span className="student-badge student-badge-purple">{app.applicationType}</span></td>
                      <td>
                        <strong>{app.subject}</strong>
                        <p style={{ fontSize: '0.78rem', color: '#64748b', margin: '2px 0 0' }}>{app.description}</p>
                      </td>
                      <td>
                        {app.requiredDocumentsList ? (
                          <div style={{ fontSize: '0.82rem', color: '#b45309', background: '#fef3c7', padding: '6px', borderRadius: '6px', border: '1px solid #fde68a' }}>
                            <strong>📁 Required:</strong> {app.requiredDocumentsList}
                          </div>
                        ) : (
                          <span style={{ fontSize: '0.82rem', color: '#334155' }}>
                            {app.officeComment || 'Under review'}
                          </span>
                        )}
                      </td>
                      <td>
                        {app.officialDocument?.fileUrl ? (
                          <div style={{ display: 'flex', gap: '4px' }}>
                            <a href={`http://localhost:5000${app.officialDocument.fileUrl}`} target="_blank" rel="noopener noreferrer" className="student-btn student-btn-success student-btn-sm">
                              🎓 View PDF
                            </a>
                            <a href={`http://localhost:5000${app.officialDocument.fileUrl}?download=true`} className="student-btn student-btn-primary student-btn-sm">
                              💾 Download
                            </a>
                          </div>
                        ) : (
                          <span style={{ color: '#94a3b8', fontSize: '0.8rem' }}>Processing</span>
                        )}
                      </td>
                      <td>
                        <span className={`student-badge ${
                          app.status === 'Completed' ? 'student-badge-success' :
                          app.status === 'Correction Required' ? 'student-badge-danger' :
                          app.status === 'Approved' ? 'student-badge-info' : 'student-badge-warning'
                        }`}>
                          {app.status === 'Correction Required' ? 'Doc Required' : app.status}
                        </span>
                      </td>
                      <td>
                        {app.status === 'Correction Required' && (
                          <button onClick={() => setResubmitApp(app)} className="student-btn student-btn-primary student-btn-sm" style={{ background: '#d97706', borderColor: '#d97706' }}>
                            📁 Upload Doc
                          </button>
                        )}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="7" style={{ textAlign: 'center', padding: '30px' }}>
                      <div className="student-empty-box">
                        <span className="student-empty-icon">📄</span>
                        <p className="student-empty-text">No applications submitted yet.</p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </StudentCard>
    </StudentLayout>
  );
};

export default OnlineApplications;
