import Book from '../models/Book.js';
import { extractCollegeId, getTenantFilter, verifyTenantAccess } from '../utils/tenantHelper.js';

// Get Books with Server-Side Pagination, Search, Filtering & Sorting (Tenant Scoped)
export const getBooks = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    const { search, department, category, language, bookType, availability, sortBy, sortOrder } = req.query;

    let query = getTenantFilter(req, { status: { $ne: 'archived' } });

    // Department Filter
    if (department && department !== 'All') {
      query.department = department;
    }

    // Category Filter
    if (category && category !== 'All') {
      query.category = category;
    }

    // Language Filter
    if (language && language !== 'All') {
      query.bookLanguage = language;
    }

    // Book Type Filter
    if (bookType && bookType !== 'All') {
      query.bookType = bookType;
    }

    // Availability Filter
    if (availability === 'Available') {
      query.availableQuantity = { $gt: 2 };
    } else if (availability === 'Limited Stock') {
      query.availableQuantity = { $gte: 1, $lte: 2 };
    } else if (availability === 'Out of Stock') {
      query.availableQuantity = 0;
    }

    // Search Query (title, author, ISBN, subject, department, publisher)
    if (search && search.trim() !== '') {
      const searchRegex = new RegExp(search.trim(), 'i');
      query.$or = [
        { title: searchRegex },
        { author: searchRegex },
        { isbn: searchRegex },
        { subject: searchRegex },
        { department: searchRegex },
        { publisher: searchRegex },
        { bookId: searchRegex }
      ];
    }

    // Sorting
    let sortOptions = { createdAt: -1 };
    if (sortBy) {
      const order = sortOrder === 'asc' ? 1 : -1;
      sortOptions = { [sortBy]: order };
    }

    const total = await Book.countDocuments(query);
    const books = await Book.find(query)
      .sort(sortOptions)
      .skip(skip)
      .limit(limit);

    res.json({
      books,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit)
    });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching books catalog', error: error.message });
  }
};

// Get Single Book by ID (Tenant Scoped)
export const getBookById = async (req, res) => {
  try {
    const book = await Book.findById(req.params.id);
    if (!book) return res.status(404).json({ message: 'Book record not found' });
    if (!verifyTenantAccess(book, req, res)) return;

    res.json(book);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching book details', error: error.message });
  }
};

// Add New Book (Tenant Scoped)
export const addBook = async (req, res) => {
  try {
    const { title, author, isbn, department, category, quantity, collegeId: bodyCollegeId } = req.body;
    const targetCollegeId = bodyCollegeId || extractCollegeId(req);

    if (!title || !author) {
      return res.status(400).json({ message: 'Title and Author are required' });
    }

    const bookId = req.body.bookId || `BK-${Date.now().toString().slice(-4)}`;
    const isbnVal = isbn || `978-81-${Math.floor(1000 + Math.random() * 9000)}-${Math.floor(100000 + Math.random() * 900000)}`;

    const qty = Number(quantity) || 5;

    const newBook = new Book({
      bookId,
      collegeId: targetCollegeId,
      isbn: isbnVal,
      title,
      author,
      department: department || 'Information Technology',
      category: category || 'General Academic',
      quantity: qty,
      totalQuantity: qty,
      availableQuantity: qty,
      ...req.body
    });

    const saved = await newBook.save();
    res.status(201).json(saved);
  } catch (error) {
    res.status(500).json({ message: 'Error adding book to catalog', error: error.message });
  }
};

export const createBook = addBook;

// Update / Edit Book (Tenant Scoped)
export const updateBook = async (req, res) => {
  try {
    const book = await Book.findById(req.params.id);
    if (!book) return res.status(404).json({ message: 'Book not found' });
    if (!verifyTenantAccess(book, req, res)) return;

    const updated = await Book.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: 'Error updating book details', error: error.message });
  }
};

// Archive Book (Safe soft delete, Tenant Scoped)
export const deleteBook = async (req, res) => {
  try {
    const book = await Book.findById(req.params.id);
    if (!book) return res.status(404).json({ message: 'Book not found' });
    if (!verifyTenantAccess(book, req, res)) return;

    await Book.findByIdAndUpdate(req.params.id, { status: 'archived' });
    res.json({ message: 'Book safely archived from catalog' });
  } catch (error) {
    res.status(500).json({ message: 'Error archiving book', error: error.message });
  }
};
