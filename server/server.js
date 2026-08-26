import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import connectDB from './config/db.js';

import authRoutes from './routes/authRoutes.js';
import userRoutes from './routes/userRoutes.js';
import adminStudentRoutes from './routes/adminStudentRoutes.js';
import adminTeacherRoutes from './routes/adminTeacherRoutes.js';
import credentialRecoveryRoutes from './routes/credentialRecoveryRoutes.js';

import studentRoutes from './routes/studentRoutes.js';
import teacherRoutes from './routes/teacherRoutes.js';
import staffRoutes from './routes/staffRoutes.js';
import departmentRoutes from './routes/departmentRoutes.js';
import attendanceRoutes from './routes/attendanceRoutes.js';
import resultRoutes from './routes/resultRoutes.js';
import bookRoutes from './routes/bookRoutes.js';
import libraryRoutes from './routes/libraryRoutes.js';
import applicationRoutes from './routes/applicationRoutes.js';
import feeRoutes from './routes/feeRoutes.js';
import examRoutes from './routes/examRoutes.js';
import hallTicketRoutes from './routes/hallTicketRoutes.js';
import assignmentRoutes from './routes/assignmentRoutes.js';
import assignmentSubmissionRoutes from './routes/assignmentSubmissionRoutes.js';
import noticeRoutes from './routes/noticeRoutes.js';
import noteRoutes from './routes/noteRoutes.js';
import feedbackRoutes from './routes/feedbackRoutes.js';
import supportRoutes from './routes/supportRoutes.js';
import profileRequestRoutes from './routes/profileRequestRoutes.js';
import notificationRoutes from './routes/notificationRoutes.js';
import timetableRoutes from './routes/timetableRoutes.js';
import eventRoutes from './routes/eventRoutes.js';
import statsRoutes from './routes/statsRoutes.js';
import fileRoutes from './routes/fileRoutes.js';
import contactRoutes from './routes/contactRoutes.js';
import collegeRoutes from './routes/collegeRoutes.js';

dotenv.config();

const app = express();

// Configurable CORS for Production Vercel Frontend & Development Localhost
const allowedOrigins = process.env.ALLOWED_ORIGINS
  ? process.env.ALLOWED_ORIGINS.split(',').map(o => o.trim())
  : ['http://localhost:3000', 'http://127.0.0.1:3000', 'http://localhost:5173'];

app.use(cors({
  origin: (origin, callback) => {
    // Allow requests with no origin (like Postman, mobile apps, or serverless functions)
    if (!origin) return callback(null, true);
    if (!process.env.ALLOWED_ORIGINS || allowedOrigins.includes('*') || allowedOrigins.indexOf(origin) !== -1 || origin.endsWith('.vercel.app')) {
      return callback(null, true);
    }
    return callback(null, true);
  },
  credentials: true
}));

app.use(express.json());

// Database Connection & Auto-Seeding
connectDB();

// Health Check Endpoint (Required by Section 18)
app.get('/api/health', (req, res) => {
  const isConnected = mongoose.connection.readyState === 1;
  res.json({
    status: 'ok',
    database: isConnected ? 'connected' : 'disconnected'
  });
});

// Register All REST API Endpoints
app.use('/api/auth', authRoutes);
app.use('/api/auth/recovery', credentialRecoveryRoutes);
app.use('/api/users', userRoutes);

// Admin Specific Routers
app.use('/api/admin/students', adminStudentRoutes);
app.use('/api/admin/teachers', adminTeacherRoutes);
app.use('/api/admin', credentialRecoveryRoutes);

// Core Modules
app.use('/api/colleges', collegeRoutes);
app.use('/api/students', studentRoutes);
app.use('/api/teachers', teacherRoutes);
app.use('/api/staff', staffRoutes);
app.use('/api/departments', departmentRoutes);
app.use('/api/attendance', attendanceRoutes);
app.use('/api/results', resultRoutes);
app.use('/api/books', bookRoutes);
app.use('/api/library', libraryRoutes);
app.use('/api/applications', applicationRoutes);
app.use('/api/fees', feeRoutes);
app.use('/api/exams', examRoutes);
app.use('/api/hall-tickets', hallTicketRoutes);
app.use('/api/assignments', assignmentRoutes);
app.use('/api/submissions', assignmentSubmissionRoutes);
app.use('/api/notices', noticeRoutes);
app.use('/api/notes', noteRoutes);
app.use('/api/feedback', feedbackRoutes);
app.use('/api/support', supportRoutes);
app.use('/api/profile', profileRequestRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/timetable', timetableRoutes);
app.use('/api/events', eventRoutes);
app.use('/api/stats', statsRoutes);
app.use('/api/files', fileRoutes);
app.use('/api/contacts', contactRoutes);

// Root Endpoint
app.get('/', (req, res) => {
  res.json({ message: 'Smart College Management System API Server is running...' });
});

// 404 Route Handler
app.use((req, res) => {
  res.status(404).json({ message: 'API Route Not Found' });
});

// 500 Error Handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: 'Internal Server Error', error: err.message });
});

const PORT = process.env.PORT || 5000;
if (process.env.NODE_ENV !== 'test' && !process.env.VERCEL && !process.env.NO_LISTEN) {
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT} in ${process.env.NODE_ENV || 'development'} mode`);
  });
}

export default app;
