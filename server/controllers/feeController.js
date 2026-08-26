import Fee from '../models/Fee.js';
import Notification from '../models/Notification.js';
import Student from '../models/Student.js';
import { extractCollegeId, getTenantFilter, verifyTenantAccess } from '../utils/tenantHelper.js';

export const getFees = async (req, res) => {
  try {
    const { search, status, course } = req.query;
    let query = getTenantFilter(req);

    if (status && status !== 'all') {
      query.paymentStatus = status;
    }
    if (course && course !== 'all') {
      query.course = course;
    }
    if (search) {
      query.$or = [
        { studentName: { $regex: search, $options: 'i' } },
        { rollNo: { $regex: search, $options: 'i' } }
      ];
    }

    const list = await Fee.find(query).sort({ updatedAt: -1 });
    res.json(list);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching fee records', error: error.message });
  }
};

export const getStudentFee = async (req, res) => {
  try {
    const rollNoParam = req.params.rollNo ? req.params.rollNo.trim() : '';
    const collegeId = extractCollegeId(req);
    const tenantFilter = collegeId ? { collegeId } : {};

    let fee = await Fee.findOne({ rollNo: { $regex: new RegExp(`^${rollNoParam}$`, 'i') }, ...tenantFilter });

    if (!fee) {
      // Find student by rollNo (Tenant Scoped)
      const student = await Student.findOne({ rollNo: rollNoParam, ...tenantFilter });
      fee = new Fee({
        rollNo: rollNoParam || 'IT-101',
        collegeId: collegeId || student?.collegeId,
        studentName: student?.name || 'Student',
        student: student?._id || null,
        course: student?.course || 'BSc IT',
        semester: student?.semester || 'Semester V',
        totalFees: 25000,
        paidAmount: 0,
        pendingAmount: 25000,
        paymentStatus: 'Pending',
        receiptNumber: `REC-${Date.now().toString().slice(-6)}`
      });
      await fee.save();
    }

    res.json(fee);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching student fee info', error: error.message });
  }
};

export const recordPayment = async (req, res) => {
  try {
    const { id } = req.params;
    const { rollNo, amount, paymentMethod, paymentMode, transactionId, remarks, recordedBy } = req.body;
    const collegeId = extractCollegeId(req);

    const paymentAmount = Number(amount);
    if (isNaN(paymentAmount) || paymentAmount <= 0) {
      return res.status(400).json({ message: 'Payment amount must be greater than zero.' });
    }

    let fee = null;
    if (id && id !== 'pay') {
      fee = await Fee.findById(id);
    }
    if (!fee && rollNo) {
      fee = await Fee.findOne({ rollNo: rollNo.trim(), ...(collegeId ? { collegeId } : {}) });
    }

    if (!fee) {
      return res.status(404).json({ message: 'Fee statement record not found for student.' });
    }
    if (!verifyTenantAccess(fee, req, res)) return;

    if (fee.pendingAmount === 0) {
      return res.status(400).json({ message: 'Fee statement is already FULLY PAID. Pending dues are ₹0.' });
    }

    if (paymentAmount > fee.pendingAmount) {
      return res.status(400).json({ message: `Payment amount (₹${paymentAmount.toLocaleString()}) exceeds remaining pending dues (₹${fee.pendingAmount.toLocaleString()}).` });
    }

    const cleanMethod = paymentMethod || paymentMode || 'UPI';
    const cleanTxnId = transactionId ? transactionId.trim() : (cleanMethod === 'Cash' ? 'CASH-REC' : `TXN-${Date.now().toString().slice(-6)}`);
    const receiptNo = `REC-${Date.now().toString().slice(-6)}`;
    const staffName = recordedBy || req.user?.name || 'Office Staff';
    const cleanRemarks = remarks ? remarks.trim() : 'Fee Payment';

    // Update balances
    fee.paidAmount += paymentAmount;
    fee.pendingAmount = Math.max(0, fee.totalFees - fee.paidAmount);
    fee.paymentStatus = fee.pendingAmount === 0 ? 'Paid' : 'Partial';
    fee.receiptNumber = receiptNo;
    fee.lastPaymentDate = new Date();
    fee.lastPaymentAmount = paymentAmount;
    fee.lastPaymentMethod = cleanMethod;
    fee.lastTransactionId = cleanTxnId;
    fee.lastRemarks = cleanRemarks;

    // Append to payment history
    fee.paymentHistory.push({
      receiptNumber: receiptNo,
      amount: paymentAmount,
      paymentMethod: cleanMethod,
      transactionId: cleanTxnId,
      paymentDate: new Date(),
      remarks: cleanRemarks,
      recordedBy: staffName
    });

    const updatedFee = await fee.save();

    // Trigger Notification for Student (Tenant Scoped)
    await Notification.create({
      recipientRollNo: fee.rollNo,
      collegeId: fee.collegeId,
      sender: staffName,
      senderRole: 'office',
      type: 'Fee Payment',
      title: '💳 Fee Payment Recorded',
      message: `Payment of ₹${paymentAmount.toLocaleString()} via ${cleanMethod} recorded successfully. Receipt No: ${receiptNo}. Pending balance: ₹${fee.pendingAmount.toLocaleString()}.`,
      relatedModule: 'fees'
    });

    res.status(200).json({
      message: `Payment of ₹${paymentAmount.toLocaleString()} recorded successfully for ${fee.studentName}!`,
      fee: updatedFee,
      receipt: {
        receiptNumber: receiptNo,
        studentName: fee.studentName,
        rollNo: fee.rollNo,
        amount: paymentAmount,
        paymentMethod: cleanMethod,
        transactionId: cleanTxnId,
        paymentDate: fee.lastPaymentDate,
        pendingAmount: fee.pendingAmount,
        recordedBy: staffName
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Error recording fee payment', error: error.message });
  }
};

// Summary & Daily Collection Reports (Tenant Scoped)
export const getOfficeFeeSummary = async (req, res) => {
  try {
    const filter = getTenantFilter(req);
    const allFees = await Fee.find(filter);
    const totalStudents = allFees.length;
    const fullyPaid = allFees.filter(f => f.paymentStatus === 'Paid').length;
    const partiallyPaid = allFees.filter(f => f.paymentStatus === 'Partial').length;
    const pendingCount = allFees.filter(f => f.paymentStatus === 'Pending').length;
    const totalCollected = allFees.reduce((acc, f) => acc + (f.paidAmount || 0), 0);
    const totalPendingDues = allFees.reduce((acc, f) => acc + (f.pendingAmount || 0), 0);

    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    let todaysCollections = 0;
    allFees.forEach(f => {
      if (f.paymentHistory && f.paymentHistory.length > 0) {
        f.paymentHistory.forEach(ph => {
          if (new Date(ph.paymentDate) >= startOfToday) {
            todaysCollections += ph.amount;
          }
        });
      }
    });

    res.json({
      totalStudents,
      fullyPaid,
      partiallyPaid,
      pendingCount,
      totalCollected,
      totalPendingDues,
      todaysCollections
    });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching fee summary', error: error.message });
  }
};

export const getAllPaymentHistory = async (req, res) => {
  try {
    const { search, paymentMethod, date } = req.query;
    const filter = getTenantFilter(req);
    const allFees = await Fee.find(filter).sort({ updatedAt: -1 });
    let transactions = [];

    allFees.forEach(f => {
      if (f.paymentHistory && f.paymentHistory.length > 0) {
        f.paymentHistory.forEach(ph => {
          transactions.push({
            _id: ph._id,
            receiptNumber: ph.receiptNumber,
            studentName: f.studentName,
            rollNo: f.rollNo,
            course: f.course,
            amount: ph.amount,
            paymentMethod: ph.paymentMethod,
            transactionId: ph.transactionId,
            paymentDate: ph.paymentDate,
            remarks: ph.remarks,
            recordedBy: ph.recordedBy,
            totalFees: f.totalFees,
            paidAmount: f.paidAmount,
            pendingAmount: f.pendingAmount
          });
        });
      }
    });

    // Filter transactions
    if (search) {
      const s = search.toLowerCase();
      transactions = transactions.filter(t =>
        t.studentName.toLowerCase().includes(s) ||
        t.rollNo.toLowerCase().includes(s) ||
        t.receiptNumber.toLowerCase().includes(s) ||
        t.transactionId.toLowerCase().includes(s)
      );
    }

    if (paymentMethod && paymentMethod !== 'all') {
      transactions = transactions.filter(t => t.paymentMethod === paymentMethod);
    }

    if (date) {
      transactions = transactions.filter(t => {
        const d = new Date(t.paymentDate).toISOString().split('T')[0];
        return d === date;
      });
    }

    transactions.sort((a, b) => new Date(b.paymentDate) - new Date(a.paymentDate));
    res.json(transactions);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching payment history', error: error.message });
  }
};

export const getDailyCollectionReport = async (req, res) => {
  try {
    const targetDate = req.query.date || new Date().toISOString().split('T')[0];
    const filter = getTenantFilter(req);
    const allFees = await Fee.find(filter);

    let cashTotal = 0;
    let upiTotal = 0;
    let bankTotal = 0;
    let totalTransactions = 0;
    let totalCollection = 0;
    let dailyRecords = [];

    allFees.forEach(f => {
      if (f.paymentHistory && f.paymentHistory.length > 0) {
        f.paymentHistory.forEach(ph => {
          const phDate = new Date(ph.paymentDate).toISOString().split('T')[0];
          if (phDate === targetDate) {
            totalTransactions++;
            totalCollection += ph.amount;

            if (ph.paymentMethod === 'Cash') cashTotal += ph.amount;
            else if (ph.paymentMethod === 'UPI') upiTotal += ph.amount;
            else bankTotal += ph.amount;

            dailyRecords.push({
              receiptNumber: ph.receiptNumber,
              studentName: f.studentName,
              rollNo: f.rollNo,
              amount: ph.amount,
              paymentMethod: ph.paymentMethod,
              transactionId: ph.transactionId,
              remarks: ph.remarks,
              recordedBy: ph.recordedBy
            });
          }
        });
      }
    });

    res.json({
      date: targetDate,
      totalTransactions,
      totalCollection,
      cashTotal,
      upiTotal,
      bankTotal,
      dailyRecords
    });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching daily collection report', error: error.message });
  }
};
