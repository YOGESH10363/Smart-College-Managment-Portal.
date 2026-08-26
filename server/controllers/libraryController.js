import LibraryTransaction from '../models/LibraryTransaction.js';
import Book from '../models/Book.js';
import Notification from '../models/Notification.js';
import { extractCollegeId, getTenantFilter, verifyTenantAccess } from '../utils/tenantHelper.js';

export const getTransactions = async (req, res) => {
  try {
    const filter = getTenantFilter(req);
    const list = await LibraryTransaction.find(filter).sort({ createdAt: -1 });
    res.json(list);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching transactions', error: error.message });
  }
};

export const getStudentTransactions = async (req, res) => {
  try {
    const filter = getTenantFilter(req, { rollNo: req.params.rollNo });
    const list = await LibraryTransaction.find(filter).sort({ createdAt: -1 });
    res.json(list);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching student library records', error: error.message });
  }
};

export const issueBook = async (req, res) => {
  try {
    const { rollNo, studentName, bookId, dueDate, collegeId: bodyCollegeId } = req.body;
    const targetCollegeId = bodyCollegeId || extractCollegeId(req);

    if (!rollNo || !bookId) {
      return res.status(400).json({ message: 'Student Roll No and Book ID are required' });
    }

    const book = await Book.findOne({ bookId, ...(targetCollegeId ? { collegeId: targetCollegeId } : {}) });
    if (!book) {
      return res.status(404).json({ message: 'Book not found in library catalog for this college' });
    }

    if (book.availableQuantity <= 0) {
      return res.status(400).json({ message: `Book "${book.title}" is currently out of stock (Available: 0)` });
    }

    const today = new Date().toISOString().split('T')[0];
    const defaultDue = dueDate || new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

    const transaction = new LibraryTransaction({
      rollNo,
      collegeId: targetCollegeId,
      studentName: studentName || 'Student',
      bookId,
      bookTitle: book.title,
      issueDate: today,
      dueDate: defaultDue,
      status: 'Issued'
    });

    await transaction.save();

    // Decrement availableQuantity
    book.availableQuantity -= 1;
    await book.save();

    // Create Notification for Student (Tenant Scoped)
    await Notification.create({
      recipientRollNo: rollNo,
      collegeId: targetCollegeId,
      sender: 'Library Department',
      senderRole: 'librarian',
      type: 'Book Issued',
      title: `Library Book Issued: ${book.title}`,
      message: `You have borrowed "${book.title}". Please return or renew by ${defaultDue}.`,
      relatedModule: 'library'
    });

    res.status(201).json({ message: 'Book issued successfully', transaction, availableQuantity: book.availableQuantity });
  } catch (error) {
    res.status(500).json({ message: 'Error issuing book', error: error.message });
  }
};

export const returnBook = async (req, res) => {
  try {
    const transaction = await LibraryTransaction.findById(req.params.id);
    if (!transaction) {
      return res.status(404).json({ message: 'Library transaction not found' });
    }
    if (!verifyTenantAccess(transaction, req, res)) return;

    if (transaction.status === 'Returned') {
      return res.status(400).json({ message: 'Book has already been returned' });
    }

    const today = new Date().toISOString().split('T')[0];
    transaction.status = 'Returned';
    transaction.returnDate = today;
    await transaction.save();

    // Increment availableQuantity (Tenant Scoped)
    const book = await Book.findOne({ bookId: transaction.bookId, ...(transaction.collegeId ? { collegeId: transaction.collegeId } : {}) });
    if (book) {
      book.availableQuantity += 1;
      await book.save();
    }

    // Create Notification
    await Notification.create({
      recipientRollNo: transaction.rollNo,
      collegeId: transaction.collegeId,
      sender: 'Library Department',
      senderRole: 'librarian',
      type: 'Book Returned',
      title: `Book Return Confirmed: ${transaction.bookTitle}`,
      message: `Return of "${transaction.bookTitle}" confirmed on ${today}. Thank you!`,
      relatedModule: 'library'
    });

    res.json({ message: 'Book returned successfully', transaction });
  } catch (error) {
    res.status(500).json({ message: 'Error returning book', error: error.message });
  }
};

export const renewBook = async (req, res) => {
  try {
    const transaction = await LibraryTransaction.findById(req.params.id);
    if (!transaction) {
      return res.status(404).json({ message: 'Transaction record not found' });
    }
    if (!verifyTenantAccess(transaction, req, res)) return;

    const currentDue = new Date(transaction.dueDate);
    const newDueDate = new Date(currentDue.setDate(currentDue.getDate() + 14)).toISOString().split('T')[0];

    transaction.dueDate = newDueDate;
    transaction.renewalCount = (transaction.renewalCount || 0) + 1;
    transaction.status = 'Renewed';
    await transaction.save();

    await Notification.create({
      recipientRollNo: transaction.rollNo,
      collegeId: transaction.collegeId,
      sender: 'Library Department',
      senderRole: 'librarian',
      type: 'Book Renewed',
      title: `Book Due Date Extended: ${transaction.bookTitle}`,
      message: `Due date for "${transaction.bookTitle}" has been extended to ${newDueDate}.`,
      relatedModule: 'library'
    });

    res.json({ message: 'Book renewed successfully', transaction });
  } catch (error) {
    res.status(500).json({ message: 'Error renewing book', error: error.message });
  }
};
