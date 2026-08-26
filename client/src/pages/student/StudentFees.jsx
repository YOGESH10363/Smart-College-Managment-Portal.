import React, { useState, useEffect, useContext } from 'react';
import { Link } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import StudentLayout from '../../components/student/StudentLayout';
import StudentPageHeader from '../../components/StudentPageHeader';
import StudentCard from '../../components/student/StudentCard';
import api from '../../services/api';
import Loading from '../../components/Loading';

const StudentFees = () => {
  const { user } = useContext(AuthContext);
  const [feeData, setFeeData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchFeeStatement();
  }, [user]);

  const fetchFeeStatement = async () => {
    try {
      const rollNoParam = user?.rollNo || 'IT-101';
      const res = await api.get(`/fees/student/${rollNoParam}`);
      setFeeData(res.data);
      setLoading(false);
    } catch (err) {
      console.error('Error fetching fee statement:', err);
      setLoading(false);
    }
  };

  return (
    <StudentLayout>
      <StudentPageHeader
        icon="💰"
        title="College Fees Statement"
        subtitle="View annual fee statement, paid receipts & pending balance"
        extraAction={
          feeData && (
            <Link to="/student/fee-receipt" className="student-btn student-btn-success">
              🧾 Print Official Fee Receipt
            </Link>
          )
        }
      />

      {loading ? (
        <Loading message="Loading fee statement..." />
      ) : feeData ? (
        <StudentCard style={{ maxWidth: '900px', margin: '0 auto 30px' }}>
          <h2 className="student-card-title">
            <span>📜 Academic Fee Summary ({feeData.rollNo})</span>
            <span className={`student-badge ${feeData.paymentStatus === 'Paid' ? 'student-badge-success' : feeData.paymentStatus === 'Partial' ? 'student-badge-warning' : 'student-badge-danger'}`}>
              Status: {feeData.paymentStatus}
            </span>
          </h2>

          <div style={{ fontSize: '0.95rem', lineHeight: '1.8', marginBottom: '25px', color: '#334155' }}>
            <p><strong>Student Name:</strong> {feeData.studentName}</p>
            <p><strong>Roll Number:</strong> {feeData.rollNo}</p>
            <p><strong>Course & Semester:</strong> {feeData.course} ({feeData.semester})</p>
            {feeData.receiptNumber && <p><strong>Latest Receipt #:</strong> <span className="student-badge student-badge-info">{feeData.receiptNumber}</span></p>}
            {feeData.lastPaymentDate && <p><strong>Last Payment Date:</strong> {new Date(feeData.lastPaymentDate).toLocaleDateString('en-IN')}</p>}
          </div>

          <div className="student-summary-grid" style={{ marginBottom: '30px' }}>
            <div className="student-summary-box">
              <span className="student-summary-label">Total Annual Fees</span>
              <span className="student-summary-value">₹{(feeData.totalFees || 25000).toLocaleString()}</span>
              <span className="student-summary-sub">Approved academic fee</span>
            </div>

            <div className="student-summary-box" style={{ background: '#f0fdf4', borderColor: '#bbf7d0' }}>
              <span className="student-summary-label" style={{ color: '#15803d' }}>Paid Amount</span>
              <span className="student-summary-value" style={{ color: '#16a34a' }}>₹{(feeData.paidAmount || 0).toLocaleString()}</span>
              <span className="student-summary-sub">Confirmed receipts</span>
            </div>

            <div className="student-summary-box" style={{ background: feeData.pendingAmount > 0 ? '#fef2f2' : '#f0fdf4', borderColor: feeData.pendingAmount > 0 ? '#fecaca' : '#bbf7d0' }}>
              <span className="student-summary-label" style={{ color: feeData.pendingAmount > 0 ? '#b91c1c' : '#15803d' }}>Pending Balance</span>
              <span className="student-summary-value" style={{ color: feeData.pendingAmount > 0 ? '#dc2626' : '#16a34a' }}>
                ₹{(feeData.pendingAmount || 0).toLocaleString()}
              </span>
              <span className="student-summary-sub">{feeData.pendingAmount > 0 ? 'Due before semester exams' : 'No balance due'}</span>
            </div>
          </div>

          {/* Payment Transaction History Table */}
          <h4 style={{ color: '#1e1b4b', marginBottom: '12px', fontSize: '1.05rem', fontWeight: 800 }}>
            💳 Confirmed Payment Receipts & Transaction Log
          </h4>
          <div className="student-table-responsive">
            <table className="student-table">
              <thead>
                <tr>
                  <th>Receipt #</th>
                  <th>Payment Date</th>
                  <th>Amount Paid</th>
                  <th>Method</th>
                  <th>Txn / Ref ID</th>
                  <th>Remarks</th>
                </tr>
              </thead>
              <tbody>
                {feeData.paymentHistory && feeData.paymentHistory.length > 0 ? (
                  feeData.paymentHistory.map((item, idx) => (
                    <tr key={idx}>
                      <td><code>{item.receiptNumber}</code></td>
                      <td>{new Date(item.paymentDate).toLocaleDateString('en-IN')}</td>
                      <td><strong style={{ color: '#16a34a' }}>₹{Number(item.amount).toLocaleString()}</strong></td>
                      <td><span className="student-badge student-badge-info">{item.paymentMethod}</span></td>
                      <td><small>{item.transactionId || 'CASH-REC'}</small></td>
                      <td><small>{item.remarks || 'Term Fee Payment'}</small></td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="6" style={{ textAlign: 'center', padding: '20px' }}>No payments recorded yet.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </StudentCard>
      ) : (
        <StudentCard style={{ textAlign: 'center', padding: '40px' }}>
          <div className="student-empty-box">
            <span className="student-empty-icon">💰</span>
            <p className="student-empty-text">No fee statement record found for Roll No ({user?.rollNo || 'N/A'}).</p>
          </div>
        </StudentCard>
      )}
    </StudentLayout>
  );
};

export default StudentFees;
