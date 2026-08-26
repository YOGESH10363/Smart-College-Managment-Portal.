# SOFTWARE REQUIREMENTS SPECIFICATION (SRS)
## SMART COLLEGE MANAGEMENT SYSTEM

---

### 1. Introduction

#### 1.1 Purpose
This Software Requirements Specification (SRS) document details the functional, non-functional, hardware, software, database, and security requirements for the **Smart College Management System** (MERN Multi-Tenant Educational ERP).

#### 1.2 Scope
The software system manages multi-college educational operations, providing customized web portals for 7 user classes: Students, Teachers/Faculty, Librarians, Office Staff, Exam Department Officers, HODs, and Administrators.

#### 1.3 Definitions & Acronyms
- **ERP:** Enterprise Resource Planning
- **MERN:** MongoDB, Express.js, React.js, Node.js
- **RBAC:** Role-Based Access Control
- **Tenant:** An autonomous college institution sharing the multi-tenant database infrastructure safely.
- **ODM:** Object Data Modeling (Mongoose)

---

### 2. Overall Description

#### 2.1 Product Perspective
The system is an autonomous web-based SaaS platform consisting of a React single-page frontend application, a Node.js/Express RESTful API server, and a MongoDB database engine.

#### 2.2 Product Functions
- College Selection & Search Master Directory
- Role-Based Authentication & Credential Recovery
- Student Attendance Management & Rosters
- Assignment & Study Material Management
- Examination Scheduling, Hall Ticket Publishing, and Result Management
- Library Book Cataloging & Circulation Transactions
- Fee Management, Receipt Generation, and Concession Processing
- Certificate Application Workflow & MahaDBT Scholarship Tracking
- System Notice Board, Events Calendar, and Support Ticketing
- Admin User Creation, Credential Management, and Department Administration

---

### 3. User Classes and Roles

#### 3.1 Student
- Authenticates into student dashboard using roll number/username.
- Views course timetables, notices, notifications, and events.
- Tracks attendance statistics per subject in real-time.
- Views exam timetables, downloads hall tickets, and views semester mark sheets.
- Views fee status and downloads official fee receipts.
- Accesses library book catalog and active borrowing history.
- Submits online applications for Leaving Certificates, Bonafide Certificates, and Transcripts.
- Accesses study notes and submits assignments.
- Submits feedback and support tickets.

#### 3.2 Teacher / Faculty
- Authenticates into teacher dashboard.
- Selects Department, Course, Semester, Division, Subject, and Date to load class student rosters.
- Marks student attendance (Present/Absent) with one-click bulk controls and updates MongoDB.
- Uploads PDF/Word study notes for assigned classes.
- Creates assignments with deadline dates and views student submissions.
- Uploads internal and semester examination marks.
- Posts academic notices and views attendance percentage reports.

#### 3.3 HOD (Head of Department)
- Inherits teacher capabilities plus department oversight.
- Manages departmental notices and staff directory listings.

#### 3.4 Librarian
- Manages book catalog (Add, Edit, Delete books, ISBN, Author, Copies, Category).
- Issues books to verified students using roll numbers.
- Processes book returns, calculates due dates, and records fine payments.
- Manages book renewals and views transaction logs.

#### 3.5 Office Staff
- Manages student fee structures, records fee payments, and issues receipts.
- Processes fee concession applications (EBC / Freeship / Category concessions).
- Tracks MahaDBT scholarship application statuses (Pending, Approved, Disbursed, Rejected).
- Reviews and approves/rejects online student certificate applications.
- Manages non-teaching staff directories.

#### 3.6 Examination Department Officer
- Schedules semester examinations (Subject, Date, Time, Room, Max Marks).
- Generates and publishes official digital Hall Tickets for eligible students.
- Reviews faculty-submitted examination results.
- Publishes official semester mark sheets for student viewing.

#### 3.7 Executive Administrator
- Master control over user accounts (Create Student, Create Teacher, Create Staff, Create Admin).
- Manages user status (Active/Inactive) and role assignments.
- Resets credentials and resolves account lockout issues via Credential Management.
- Manages academic departments, courses, subjects, and divisions.
- Manages institutional academic calendars and system-wide notices.

---

### 4. Functional Requirements

#### 4.1 Tenant & Authentication Requirements
- **FR-AUTH-01:** System shall allow users to select their specific college from a searchable master directory.
- **FR-AUTH-02:** System shall authenticate users against specified `collegeId`, `username`, `password`, and `role`.
- **FR-AUTH-03:** System shall block cross-college authentication attempts with HTTP 403 Forbidden.
- **FR-AUTH-04:** System shall support credential recovery through secret verification questions.

#### 4.2 Attendance Requirements
- **FR-ATT-01:** System shall load student rosters filtered by `collegeId`, `department`, `course`, `semester`, `division`.
- **FR-ATT-02:** System shall upsert attendance records by `{ collegeId, rollNo, subject, date }` to prevent duplicates.
- **FR-ATT-03:** System shall calculate subject-wise and overall attendance percentage `(Present / Total) * 100` dynamically.

#### 4.3 Examination & Result Requirements
- **FR-EXAM-01:** System shall allow Exam Dept to create exam schedules and assign seat numbers.
- **FR-EXAM-02:** System shall publish Hall Tickets containing student details, subjects, exam dates, center, and seat number.
- **FR-EXAM-03:** System shall store subject-wise marks, grades, SGPA, and pass/fail status per student.

#### 4.4 Library Management Requirements
- **FR-LIB-01:** System shall maintain book records with total copies, available copies, shelf location, and ISBN.
- **FR-LIB-02:** System shall update book availability upon issuing or returning books.
- **FR-LIB-03:** System shall track transaction dates, due dates, return dates, and fine amounts.

#### 4.5 Fee & Application Requirements
- **FR-FEE-01:** System shall store total fees, paid fees, due fees, transaction reference, and issue payment receipts.
- **FR-APP-01:** System shall support online certificate request submission and multi-step approval workflow (Submitted ➔ Under Review ➔ Approved/Rejected ➔ Issued).

---

### 5. Non-Functional Requirements

#### 5.1 Security Requirements
- All passwords must be hashed using BcryptJS (salt factor 10).
- API requests must transmit tenant context headers (`x-college-id`, `x-user-id`, `x-user-role`).
- All database queries must enforce tenant scoping to prevent cross-tenant data leakage.

#### 5.2 Performance Requirements
- API response time must be under 200 ms for routine CRUD operations.
- React SPA initial bundle build must compile cleanly via Vite in under 10 seconds.

#### 5.3 Usability Requirements
- User interface must adhere to SaaS 2.0 glassmorphism design standards.
- Fully responsive layout supporting Desktop, Tablet, and Mobile displays.

#### 5.4 Multi-College Isolation Requirements
- Every Mongoose model must include `collegeId: { type: mongoose.Schema.Types.ObjectId, ref: 'College', required: true }`.
- Compound unique indexes must include `collegeId` (e.g., `{ collegeId: 1, username: 1 }`).
