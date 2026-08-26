# UI DESIGN DOCUMENTATION
## SMART COLLEGE MANAGEMENT SYSTEM

---

### 1. Overview
The user interface of the **Smart College Management System** is designed as a modern, responsive, SaaS-grade single page application (SPA). Built using React, CSS Grid, Flexbox, and modern glassmorphism aesthetics, it provides visual feedback, role-tailored sidebar navigation, metric cards, data tables, and modal workflows.

---

### 2. Universal Landing & Selection Screens

#### 2.1 Universal Landing Page (`LandingPage.jsx`)
- **Purpose:** Primary public landing portal for discovering and selecting affiliated colleges.
- **Main UI Components:** Top header with platform branding, active college count badge, hero banner, 12 feature showcase cards, college search input, district/category filters, scrollable master college list, preview box, and "ENTER COLLEGE PORTAL →" CTA button.
- **Navigation:** Routes user to `/college/:collegeId` upon selecting an institution.

#### 2.2 College Portal Login Screen (`CollegePortal.jsx`)
- **Purpose:** Dedicated authentication portal for a selected college institution.
- **Main UI Components:** Header bar with "Selected College Portal" badge, 4-step progress tracker (College ➔ Portal ➔ Login ➔ Dashboard), dynamic institution card (Name, City, District, University, Website), 6 feature highlight cards, role selection dropdown, username/password inputs, password visibility toggle, "Remember me" checkbox, error banner, and "Quick Demo Credentials" accordion.
- **Navigation:** Redirects user to their respective role dashboard upon successful authentication.

---

### 3. Student Portal Screens

#### 3.1 Student Dashboard (`StudentDashboard.jsx`)
- **Screen Purpose:** Central hub providing quick metric cards, recent announcements, timetable summaries, and quick navigation links for students.
- **Components:** Metrics grid (Overall Attendance %, Enrolled Subjects, Pending Assignments, Library Books Issued), Recent Notices widget, Upcoming Exams widget, Quick Action buttons.

#### 3.2 Student Attendance Screen (`Attendance.jsx`)
- **Screen Purpose:** Displays subject-wise and overall attendance percentage breakdown.
- **Components:** Overall attendance progress ring/bar, subject-wise attendance table (Subject Name, Total Conducted, Total Attended, Percentage, Status Badge: Green > 75%, Yellow 60-75%, Red < 60%).

#### 3.3 Student Assignments & Notes (`Assignments.jsx`, `Notes.jsx`)
- **Screen Purpose:** Access study notes uploaded by faculty and view/submit course assignments.
- **Components:** Filterable assignment cards, submission status badge, file download links, assignment submission modal.

#### 3.4 Student Examination & Hall Ticket (`StudentExams.jsx`, `StudentHallTicket.jsx`, `Results.jsx`)
- **Screen Purpose:** View exam timetables, download official digital hall tickets, and view semester mark sheets.
- **Components:** Exam schedule list, printable Hall Ticket card (Seat No, Student Name, Roll No, Center, Exam Timetable, Instructions), Semester SGPA/CGPA result card with grade breakdown.

#### 3.5 Student Fees & Receipts (`StudentFees.jsx`, `StudentFeeReceipt.jsx`)
- **Screen Purpose:** View total course fees, paid fees, outstanding balance, and download formal payment receipts.
- **Components:** Fee summary card, transaction history table, printable PDF-style receipt modal.

#### 3.6 Student Library & Applications (`StudentLibrary.jsx`, `OnlineApplications.jsx`)
- **Screen Purpose:** Search college library books and request official certificates online.
- **Components:** Book search filter, borrowed books table, application submission modal (Leaving Certificate, Bonafide, Transcript), live status tracking timeline.

---

### 4. Teacher & Faculty Portal Screens

#### 4.1 Teacher Dashboard (`TeacherDashboard.jsx`)
- **Screen Purpose:** Overview of assigned courses, today's lecture schedule, total students managed, and quick actions.
- **Components:** Summary cards, today's schedule widget, quick mark attendance CTA.

#### 4.2 Mark Attendance Screen (`MarkAttendance.jsx`)
- **Screen Purpose:** Interface for faculty to record class attendance.
- **Components:** Class filter bar (Department, Course, Semester, Division, Subject, Date), `[ 🔍 Load Students ]` button, student roster table (Roll No, Student ID, Name, Present/Absent Toggle Switches), `[ ✅ Mark All Present ]` bulk CTA, `[ 💾 Save Attendance ]` CTA.

#### 4.3 Upload Notes & Create Assignments (`UploadNotes.jsx`, `CreateAssignment.jsx`)
- **Screen Purpose:** Upload course study materials and publish assignments.
- **Components:** Note upload form (Title, Department, Subject, File URL/Attachment), Assignment form (Title, Description, Due Date, Total Marks).

#### 4.4 Upload Results (`UploadResults.jsx`)
- **Screen Purpose:** Enter internal and semester examination marks for assigned classes.
- **Components:** Class selector, student marks entry table (Roll No, Name, Internal Marks, External Marks, Total Marks), submit for review button.

---

### 5. Librarian Portal Screens

#### 5.1 Librarian Dashboard & Book Management (`LibrarianDashboard.jsx`, `BookManagement.jsx`)
- **Screen Purpose:** Manage library catalog and monitor daily circulation activities.
- **Components:** Total books count, issued books count, overdue count cards, book catalog table with Search/Add/Edit/Delete actions.

#### 5.2 Issue & Return Books (`IssueBook.jsx`, `ReturnBook.jsx`)
- **Screen Purpose:** Issue books to students and process returned items.
- **Components:** Student roll number lookup, ISBN scanner/input, return date calculator, fine calculation modal.

---

### 6. Office Staff Portal Screens

#### 6.1 Office Dashboard & Fee Management (`OfficeDashboard.jsx`, `FeeManagement.jsx`)
- **Screen Purpose:** Administer student fee collections, concessions, and financial records.
- **Components:** Total fee collection metrics, fee status table, payment entry form, receipt generator.

#### 6.2 Application Workflow & MahaDBT (`ApplicationWorkflow.jsx`, `MahadbtManagement.jsx`)
- **Screen Purpose:** Process student certificate requests and track government scholarship applications.
- **Components:** Pending application cards, document verification modal, approve/reject buttons, MahaDBT status tracking table.

---

### 7. Exam Department Portal Screens

#### 7.1 Exam Dept Dashboard & Hall Ticket Publisher (`ExamDeptDashboard.jsx`, `HallTicketPublisher.jsx`)
- **Screen Purpose:** Schedule semester exams and generate hall tickets for eligible students.
- **Components:** Exam schedule creator, hall ticket publishing checklist, batch hall ticket generator button.

#### 7.2 Result Review & Publishing (`ResultReviewPublish.jsx`)
- **Screen Purpose:** Audit faculty-submitted marks and publish official semester results.
- **Components:** Department-wise mark sheet audit table, SGPA calculator, `[ 🚀 Publish Results ]` CTA.

---

### 8. Executive Admin Portal Screens

#### 8.1 Admin Dashboard & User Management (`AdminDashboard.jsx`, `UserManagement.jsx`, `AddStudent.jsx`, `AddTeacher.jsx`)
- **Screen Purpose:** Complete control over college platform operations, users, and settings.
- **Components:** Master system metrics (Total Students, Faculty, Staff, Departments, Courses), user list table with search/role filters, user creation forms.

#### 8.2 Department & Credential Management (`DepartmentManagement.jsx`, `CredentialManagement.jsx`, `AdminNoticeManagement.jsx`)
- **Screen Purpose:** Manage academic departments, reset locked user credentials, and publish college notices.
- **Components:** Department tree view, password reset modal, notice composer editor.
