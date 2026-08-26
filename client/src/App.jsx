import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';

// Public Pages & Multi-College Entry Routes
import LandingPage from './pages/LandingPage';
import CollegePortal from './pages/CollegePortal';
import ForgotPassword from './pages/auth/ForgotPassword';
import ForgotUsername from './pages/auth/ForgotUsername';
import ContactDirectory from './pages/ContactDirectory';
import CollegeCalendar from './pages/CollegeCalendar';

// Student Pages
import StudentDashboard from './pages/student/StudentDashboard';
import Attendance from './pages/student/Attendance';
import Results from './pages/student/Results';
import StudentExams from './pages/student/StudentExams';
import StudentHallTicket from './pages/student/StudentHallTicket';
import Assignments from './pages/student/Assignments';
import Notes from './pages/student/Notes';
import StudentLibrary from './pages/student/StudentLibrary';
import StudentFees from './pages/student/StudentFees';
import StudentFeeReceipt from './pages/student/StudentFeeReceipt';
import Timetable from './pages/student/Timetable';
import Notices from './pages/student/Notices';
import OnlineApplications from './pages/student/OnlineApplications';
import StudentEvents from './pages/student/StudentEvents';
import Notifications from './pages/student/Notifications';
import StudentProfile from './pages/student/StudentProfile';
import StudentSupport from './pages/student/StudentSupport';
import Feedback from './pages/student/Feedback';

// Teacher Pages
import TeacherDashboard from './pages/teacher/TeacherDashboard';
import MarkAttendance from './pages/teacher/MarkAttendance';
import AttendanceReport from './pages/teacher/AttendanceReport';
import UploadNotes from './pages/teacher/UploadNotes';
import CreateAssignment from './pages/teacher/CreateAssignment';
import UploadResults from './pages/teacher/UploadResults';
import PostNotice from './pages/teacher/PostNotice';
import StudentList from './pages/teacher/StudentList';
import TeacherProfile from './pages/teacher/TeacherProfile';
import ChangePassword from './pages/teacher/ChangePassword';

// Librarian Pages
import LibrarianDashboard from './pages/librarian/LibrarianDashboard';
import BookManagement from './pages/librarian/BookManagement';
import IssueBook from './pages/librarian/IssueBook';
import ReturnBook from './pages/librarian/ReturnBook';

// Office Staff Pages
import OfficeDashboard from './pages/office/OfficeDashboard';
import ApplicationWorkflow from './pages/office/ApplicationWorkflow';
import FeeManagement from './pages/office/FeeManagement';
import StaffManagement from './pages/office/StaffManagement';
import MahadbtManagement from './pages/office/MahadbtManagement';
import ConcessionManagement from './pages/office/ConcessionManagement';

// Exam Department Pages
import ExamDeptDashboard from './pages/exam_dept/ExamDeptDashboard';
import ResultReviewPublish from './pages/exam_dept/ResultReviewPublish';
import ExamScheduleManagement from './pages/exam_dept/ExamScheduleManagement';
import HallTicketPublisher from './pages/exam_dept/HallTicketPublisher';

// Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminNoticeManagement from './pages/admin/AdminNoticeManagement';
import UserManagement from './pages/admin/UserManagement';
import CreateUser from './pages/admin/CreateUser';
import AddStudent from './pages/admin/AddStudent';
import AddTeacher from './pages/admin/AddTeacher';
import CredentialRecovery from './pages/admin/CredentialRecovery';
import CredentialManagement from './pages/admin/CredentialManagement';
import DepartmentManagement from './pages/admin/DepartmentManagement';
import TeachingStaffDirectory from './pages/admin/TeachingStaffDirectory';
import NonTeachingStaffDirectory from './pages/admin/NonTeachingStaffDirectory';
import HODContactsDirectory from './pages/admin/HODContactsDirectory';
import AdminApplications from './pages/admin/AdminApplications';
import AdminFees from './pages/admin/AdminFees';
import AdminResults from './pages/admin/AdminResults';
import CalendarManagement from './pages/admin/CalendarManagement';

function App() {
  return (
    <AuthProvider>
      <Router>
        <Navbar />
        <Routes>
          {/* Stage 1: Platform Landing Page */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/college/:collegeId" element={<CollegePortal />} />
          <Route path="/login" element={<CollegePortal />} />

          {/* Password & Credential Recovery */}
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/forgot-username" element={<ForgotUsername />} />

          {/* Shared Contact Directory & Global College Calendar (ALL 6 ROLES) */}
          <Route path="/contacts" element={<ProtectedRoute allowedRoles={['student', 'teacher', 'admin', 'office', 'librarian', 'exam_department']}><ContactDirectory /></ProtectedRoute>} />
          <Route path="/calendar" element={<ProtectedRoute allowedRoles={['student', 'teacher', 'admin', 'office', 'librarian', 'exam_department']}><CollegeCalendar /></ProtectedRoute>} />
          <Route path="/hod-contacts" element={<ProtectedRoute allowedRoles={['student', 'teacher', 'admin', 'office', 'librarian', 'exam_department']}><HODContactsDirectory /></ProtectedRoute>} />

          {/* Student Protected Routes */}
          <Route path="/student/dashboard" element={<ProtectedRoute allowedRoles={['student']}><StudentDashboard /></ProtectedRoute>} />
          <Route path="/student/attendance" element={<ProtectedRoute allowedRoles={['student']}><Attendance /></ProtectedRoute>} />
          <Route path="/student/results" element={<ProtectedRoute allowedRoles={['student']}><Results /></ProtectedRoute>} />
          <Route path="/student/exams" element={<ProtectedRoute allowedRoles={['student']}><StudentExams /></ProtectedRoute>} />
          <Route path="/student/hall-ticket" element={<ProtectedRoute allowedRoles={['student']}><StudentHallTicket /></ProtectedRoute>} />
          <Route path="/student/assignments" element={<ProtectedRoute allowedRoles={['student']}><Assignments /></ProtectedRoute>} />
          <Route path="/student/notes" element={<ProtectedRoute allowedRoles={['student']}><Notes /></ProtectedRoute>} />
          <Route path="/student/library" element={<ProtectedRoute allowedRoles={['student']}><StudentLibrary /></ProtectedRoute>} />
          <Route path="/student/fees" element={<ProtectedRoute allowedRoles={['student']}><StudentFees /></ProtectedRoute>} />
          <Route path="/student/fee-receipt" element={<ProtectedRoute allowedRoles={['student']}><StudentFeeReceipt /></ProtectedRoute>} />
          <Route path="/student/timetable" element={<ProtectedRoute allowedRoles={['student']}><Timetable /></ProtectedRoute>} />
          <Route path="/student/notices" element={<ProtectedRoute allowedRoles={['student']}><Notices /></ProtectedRoute>} />
          <Route path="/student/applications" element={<ProtectedRoute allowedRoles={['student']}><OnlineApplications /></ProtectedRoute>} />
          <Route path="/student/events" element={<ProtectedRoute allowedRoles={['student']}><StudentEvents /></ProtectedRoute>} />
          <Route path="/student/notifications" element={<ProtectedRoute allowedRoles={['student']}><Notifications /></ProtectedRoute>} />
          <Route path="/student/profile" element={<ProtectedRoute allowedRoles={['student']}><StudentProfile /></ProtectedRoute>} />
          <Route path="/student/support" element={<ProtectedRoute allowedRoles={['student']}><StudentSupport /></ProtectedRoute>} />
          <Route path="/student/feedback" element={<ProtectedRoute allowedRoles={['student']}><Feedback /></ProtectedRoute>} />

          {/* Teacher Protected Routes */}
          <Route path="/teacher/dashboard" element={<ProtectedRoute allowedRoles={['teacher', 'admin']}><TeacherDashboard /></ProtectedRoute>} />
          <Route path="/teacher/attendance" element={<ProtectedRoute allowedRoles={['teacher', 'admin']}><MarkAttendance /></ProtectedRoute>} />
          <Route path="/teacher/attendance-report" element={<ProtectedRoute allowedRoles={['teacher', 'admin']}><AttendanceReport /></ProtectedRoute>} />
          <Route path="/teacher/notes" element={<ProtectedRoute allowedRoles={['teacher', 'admin']}><UploadNotes /></ProtectedRoute>} />
          <Route path="/teacher/assignments" element={<ProtectedRoute allowedRoles={['teacher', 'admin']}><CreateAssignment /></ProtectedRoute>} />
          <Route path="/teacher/results" element={<ProtectedRoute allowedRoles={['teacher', 'admin']}><UploadResults /></ProtectedRoute>} />
          <Route path="/teacher/notices" element={<ProtectedRoute allowedRoles={['teacher', 'admin']}><PostNotice /></ProtectedRoute>} />
          <Route path="/teacher/students" element={<ProtectedRoute allowedRoles={['teacher', 'admin']}><StudentList /></ProtectedRoute>} />
          <Route path="/teacher/feedback" element={<ProtectedRoute allowedRoles={['teacher', 'admin']}><Feedback /></ProtectedRoute>} />
          <Route path="/teacher/profile" element={<ProtectedRoute allowedRoles={['teacher', 'admin']}><TeacherProfile /></ProtectedRoute>} />
          <Route path="/teacher/change-password" element={<ProtectedRoute allowedRoles={['teacher', 'admin']}><ChangePassword /></ProtectedRoute>} />

          {/* Librarian Protected Routes */}
          <Route path="/librarian/dashboard" element={<ProtectedRoute allowedRoles={['librarian', 'admin']}><LibrarianDashboard /></ProtectedRoute>} />
          <Route path="/librarian/books" element={<ProtectedRoute allowedRoles={['librarian', 'admin']}><BookManagement /></ProtectedRoute>} />
          <Route path="/librarian/issue-books" element={<ProtectedRoute allowedRoles={['librarian', 'admin']}><IssueBook /></ProtectedRoute>} />
          <Route path="/librarian/return-books" element={<ProtectedRoute allowedRoles={['librarian', 'admin']}><ReturnBook /></ProtectedRoute>} />

          {/* Office Staff Protected Routes */}
          <Route path="/office/dashboard" element={<ProtectedRoute allowedRoles={['office', 'admin']}><OfficeDashboard /></ProtectedRoute>} />
          <Route path="/office/applications" element={<ProtectedRoute allowedRoles={['office', 'admin']}><ApplicationWorkflow /></ProtectedRoute>} />
          <Route path="/office/fees" element={<ProtectedRoute allowedRoles={['office', 'admin']}><FeeManagement /></ProtectedRoute>} />
          <Route path="/office/staff" element={<ProtectedRoute allowedRoles={['office', 'admin']}><StaffManagement /></ProtectedRoute>} />
          <Route path="/office/mahadbt" element={<ProtectedRoute allowedRoles={['office', 'admin']}><MahadbtManagement /></ProtectedRoute>} />
          <Route path="/office/concession" element={<ProtectedRoute allowedRoles={['office', 'admin']}><ConcessionManagement /></ProtectedRoute>} />

          {/* Exam Department Protected Routes */}
          <Route path="/exam-dept/dashboard" element={<ProtectedRoute allowedRoles={['exam_department', 'admin']}><ExamDeptDashboard /></ProtectedRoute>} />
          <Route path="/exam-dept/results" element={<ProtectedRoute allowedRoles={['exam_department', 'admin']}><ResultReviewPublish /></ProtectedRoute>} />
          <Route path="/exam-dept/schedule" element={<ProtectedRoute allowedRoles={['exam_department', 'admin']}><ExamScheduleManagement /></ProtectedRoute>} />
          <Route path="/exam-dept/hall-tickets" element={<ProtectedRoute allowedRoles={['exam_department', 'admin']}><HallTicketPublisher /></ProtectedRoute>} />

          {/* Admin Protected Routes */}
          <Route path="/admin/dashboard" element={<ProtectedRoute allowedRoles={['admin']}><AdminDashboard /></ProtectedRoute>} />
          <Route path="/admin/notices" element={<ProtectedRoute allowedRoles={['admin']}><AdminNoticeManagement /></ProtectedRoute>} />
          <Route path="/admin/users" element={<ProtectedRoute allowedRoles={['admin']}><UserManagement /></ProtectedRoute>} />
          <Route path="/admin/credentials" element={<ProtectedRoute allowedRoles={['admin']}><CredentialManagement /></ProtectedRoute>} />
          <Route path="/admin/users/create" element={<ProtectedRoute allowedRoles={['admin']}><CreateUser /></ProtectedRoute>} />
          <Route path="/admin/students/add" element={<ProtectedRoute allowedRoles={['admin']}><AddStudent /></ProtectedRoute>} />
          <Route path="/admin/teachers/add" element={<ProtectedRoute allowedRoles={['admin']}><AddTeacher /></ProtectedRoute>} />
          <Route path="/admin/teaching-staff" element={<ProtectedRoute allowedRoles={['admin']}><TeachingStaffDirectory /></ProtectedRoute>} />
          <Route path="/admin/non-teaching-staff" element={<ProtectedRoute allowedRoles={['admin']}><NonTeachingStaffDirectory /></ProtectedRoute>} />
          <Route path="/admin/hod-contacts" element={<ProtectedRoute allowedRoles={['student', 'teacher', 'admin', 'office', 'librarian', 'exam_department']}><HODContactsDirectory /></ProtectedRoute>} />
          <Route path="/admin/credential-recovery" element={<ProtectedRoute allowedRoles={['admin']}><CredentialRecovery /></ProtectedRoute>} />
          <Route path="/admin/departments" element={<ProtectedRoute allowedRoles={['admin']}><DepartmentManagement /></ProtectedRoute>} />
          <Route path="/admin/applications" element={<ProtectedRoute allowedRoles={['admin']}><AdminApplications /></ProtectedRoute>} />
          <Route path="/admin/fees" element={<ProtectedRoute allowedRoles={['admin']}><AdminFees /></ProtectedRoute>} />
          <Route path="/admin/results" element={<ProtectedRoute allowedRoles={['admin']}><AdminResults /></ProtectedRoute>} />
          <Route path="/admin/calendar-manage" element={<ProtectedRoute allowedRoles={['admin']}><CalendarManagement /></ProtectedRoute>} />

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
