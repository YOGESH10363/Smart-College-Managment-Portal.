import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../../context/AuthContext';
import StudentLayout from '../../components/student/StudentLayout';
import StudentPageHeader from '../../components/StudentPageHeader';
import StudentCard from '../../components/student/StudentCard';
import api from '../../services/api';
import BannerHeader from '../../components/BannerHeader';
import Loading from '../../components/Loading';

const StudentFeeReceipt = () => {
  const { user } = useContext(AuthContext);
  const [feeData, setFeeData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchReceipt();
  }, [user]);

  const fetchReceipt = async () => {
    try {
      const rollNoParam = user?.rollNo || 'IT-101';
      const res = await api.get(`/fees/student/${rollNoParam}`);
      setFeeData(res.data);
      setLoading(false);
    } catch (err) {
      console.error('Error fetching receipt:', err);
      setLoading(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <StudentLayout>
      <div className="no-print">
        <StudentPageHeader
          icon="🧾"
          title="Official Fee Receipt"
          subtitle="Printable payment acknowledgment & official accounts receipt"
          extraAction={
            feeData && (
              <button onClick={handlePrint} className="student-btn student-btn-success">
                🖨️ Print Official Receipt
              </button>
            )
          }
        />
      </div>

      {loading ? (
        <Loading message="Loading printable receipt..." />
      ) : feeData ? (
        <StudentCard className="printable-receipt" style={{ maxWidth: '850px', margin: '0 auto 30px' }}>
          <BannerHeader />

          <div style={{ textAlign: 'center', margin: '20px 0', borderBottom: '2.5px solid #7e22ce', paddingBottom: '12px' }}>
            <h2 style={{ color: '#1e1b4b', margin: 0, fontWeight: 900, fontSize: '1.45rem' }}>OFFICIAL ACCOUNTS FEE RECEIPT</h2>
            <p style={{ margin: '6px 0 0', color: '#64748b', fontSize: '0.9rem' }}>
              Receipt #: <strong style={{ color: '#7e22ce' }}>{feeData.receiptNumber || 'REC-89012'}</strong> | Date: {feeData.lastPaymentDate ? new Date(feeData.lastPaymentDate).toLocaleDateString('en-IN') : new Date().toLocaleDateString('en-IN')}
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px 20px', marginBottom: '24px', fontSize: '0.92rem', color: '#334155', background: '#f8fafc', padding: '16px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
            <p style={{ margin: 0 }}><strong>Student Name:</strong> {feeData.studentName}</p>
            <p style={{ margin: 0 }}><strong>Roll Number:</strong> <code>{feeData.rollNo}</code></p>
            <p style={{ margin: 0 }}><strong>Course Program:</strong> {feeData.course} ({feeData.semester})</p>
            <p style={{ margin: 0 }}><strong>Payment Method:</strong> <span className="student-badge student-badge-info">{feeData.lastPaymentMethod || 'UPI / Counter'}</span></p>
            <p style={{ margin: 0 }}><strong>Txn / Ref ID:</strong> <code>{feeData.lastTransactionId || 'CASH-REC'}</code></p>
            <p style={{ margin: 0 }}><strong>Overall Status:</strong> <span className={`student-badge ${feeData.paymentStatus === 'Paid' ? 'student-badge-success' : 'student-badge-warning'}`}>{feeData.paymentStatus}</span></p>
          </div>

          {/* Detailed Payment History Breakdown */}
          <h4 style={{ color: '#1e1b4b', marginBottom: '12px', fontWeight: 800 }}>
            💳 Payment Transactions Breakdown
          </h4>
          <div className="student-table-responsive" style={{ marginBottom: '25px' }}>
            <table className="student-table">
              <thead>
                <tr>
                  <th>Receipt #</th>
                  <th>Date</th>
                  <th>Method</th>
                  <th>Txn ID</th>
                  <th>Remarks</th>
                  <th style={{ textAlign: 'right' }}>Amount Paid (₹)</th>
                </tr>
              </thead>
              <tbody>
                {feeData.paymentHistory && feeData.paymentHistory.length > 0 ? (
                  feeData.paymentHistory.map((item, idx) => (
                    <tr key={idx}>
                      <td><code>{item.receiptNumber}</code></td>
                      <td>{new Date(item.paymentDate).toLocaleDateString('en-IN')}</td>
                      <td>{item.paymentMethod}</td>
                      <td><small>{item.transactionId || 'CASH-REC'}</small></td>
                      <td><small>{item.remarks || 'Term Fee'}</small></td>
                      <td style={{ textAlign: 'right' }}><strong>₹{Number(item.amount).toLocaleString()}</strong></td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td><code>{feeData.receiptNumber || 'REC-89012'}</code></td>
                    <td>{new Date().toLocaleDateString('en-IN')}</td>
                    <td>{feeData.lastPaymentMethod || 'UPI'}</td>
                    <td>{feeData.lastTransactionId || 'CASH-REC'}</td>
                    <td>Initial Term Fee</td>
                    <td style={{ textAlign: 'right' }}><strong>₹{(feeData.paidAmount || 15000).toLocaleString()}</strong></td>
                  </tr>
                )}
                <tr style={{ background: '#f0fdf4', fontWeight: 800 }}>
                  <td colSpan="5">Total Confirmed Paid Amount</td>
                  <td style={{ textAlign: 'right', color: '#16a34a', fontSize: '1.05rem' }}>₹{(feeData.paidAmount || 0).toLocaleString()}</td>
                </tr>
                <tr style={{ color: feeData.pendingAmount > 0 ? '#dc2626' : '#16a34a' }}>
                  <td colSpan="5">Remaining Balance Outstanding</td>
                  <td style={{ textAlign: 'right', fontWeight: 900, fontSize: '1.05rem' }}>₹{(feeData.pendingAmount || 0).toLocaleString()}</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div style={{ marginTop: '40px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', color: '#475569', fontSize: '0.82rem' }}>
            <div>
              <p style={{ margin: 0 }}>Verified & Issued by Accounts Office Desk.</p>
              <p style={{ margin: 0 }}>System generated official e-receipt. Valid without physical seal.</p>
            </div>
            <div style={{ textAlign: 'center' }}>
              <div style={{ borderBottom: '1.5px dashed #94a3b8', width: '180px', marginBottom: '6px', color: '#7e22ce', fontWeight: 700 }}>Accounts Desk</div>
              <strong>Accounts Officer Signature</strong>
            </div>
          </div>
        </StudentCard>
      ) : (
        <StudentCard style={{ textAlign: 'center', padding: '40px' }}>
          <div className="student-empty-box">
            <span className="student-empty-icon">🧾</span>
            <p className="student-empty-text">No receipt found for Roll No ({user?.rollNo || 'N/A'}).</p>
          </div>
        </StudentCard>
      )}
    </StudentLayout>
  );
};

export default StudentFeeReceipt;
