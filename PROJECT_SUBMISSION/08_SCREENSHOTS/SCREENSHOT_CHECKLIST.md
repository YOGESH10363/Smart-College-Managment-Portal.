# SCREENSHOT SUBMISSION CHECKLIST
## SMART COLLEGE MANAGEMENT SYSTEM

---

### 1. Overview & Guidelines
This checklist details all major UI screens across the 7 user roles and multi-tenant stages required for project documentation and viva presentations.

---

### 2. Stage 1: Public Discovery & Login Portal

| # | Screen Name | Route / Path | Key Visible Elements | Purpose |
|---|---|---|---|---|
| **SS-01** | Universal Landing Page | `/` | Header logo, active colleges count badge (`91+`), hero banner, 12 feature showcase grid, college search input, district/category filters, college list. | Public college discovery. |
| **SS-02** | College Search & Selection | `/` | Filtered college list, selected college preview box with address and university details, "ENTER COLLEGE PORTAL →" CTA button. | Selecting target college tenant. |
| **SS-03** | College Portal Login Screen | `/college/:collegeId` | Top header, 4-step progress tracker, selected institution card, role selector, username/password inputs, demo credentials accordion. | Authenticating into college tenant. |

---

### 3. Stage 2: Student Portal Screens

| # | Screen Name | Route / Path | Key Visible Elements | Purpose |
|---|---|---|---|---|
| **SS-04** | Student Dashboard | `/student/dashboard` | Metric summary cards (Attendance %, Subjects, Pending Assignments, Books Issued), recent notices, quick action buttons. | Student dashboard overview. |
| **SS-05** | Student Attendance View | `/student/attendance` | Subject-wise attendance breakdown table (Total Conducted, Attended, %, Status Badges: Green/Yellow/Red). | Tracking attendance statistics. |
| **SS-06** | Student Assignments | `/student/assignments` | Available course assignments, due dates, total marks, submission status badges, submit assignment modal. | Viewing and submitting assignments. |
| **SS-07** | Student Notes & Materials | `/student/notes` | Uploaded PDF/document study materials grouped by subject, download buttons. | Downloading study notes. |
| **SS-08** | Student Exam Schedule | `/student/exams` | Examination timetable list, date, time, subject, room number. | Viewing upcoming exam dates. |
| **SS-09** | Digital Hall Ticket | `/student/hall-ticket` | Printable Hall Ticket card (Seat No, Student Photo/Details, Exam Schedule, Instructions, Seal). | Downloading exam hall ticket. |
| **SS-10** | Semester Results / Marksheet | `/student/results` | Subject-wise internal/external marks, total percentage, SGPA score, Pass/Fail badge. | Viewing semester academic results. |
| **SS-11** | Fees & Receipts | `/student/fees` | Total fee, paid fee, due balance cards, receipt download button, printable fee receipt modal. | Reviewing fees and receipts. |
| **SS-12** | Library Catalog Search | `/student/library` | Book search bar, available copies badge, shelf location, active borrowing history. | Searching library books. |
| **SS-13** | Online Certificate Request | `/student/applications` | Application type selector (Bonafide, Leaving, Transcript), request history table, status progress bar. | Requesting college certificates. |

---

### 4. Stage 3: Teacher & Faculty Portal Screens

| # | Screen Name | Route / Path | Key Visible Elements | Purpose |
|---|---|---|---|---|
| **SS-14** | Teacher Dashboard | `/teacher/dashboard` | Assigned classes metric cards, today's lecture schedule widget, quick mark attendance CTA. | Faculty dashboard overview. |
| **SS-15** | Mark Student Attendance | `/teacher/mark-attendance` | Class filter dropdowns (Dept, Course, Sem, Div, Subject, Date), `[ Load Students ]` CTA, student roster table, Present/Absent switches, Save CTA. | Marking daily class attendance. |
| **SS-16** | Attendance Summary Report | `/teacher/attendance-report` | Class-wise attendance percentage analysis, low-attendance alert highlight (>75% check). | Generating attendance reports. |
| **SS-17** | Upload Study Notes | `/teacher/upload-notes` | Note creation form (Title, Department, Subject, File attachment/URL), uploaded notes table. | Sharing digital study notes. |
| **SS-18** | Create Assignment | `/teacher/create-assignment` | Assignment form (Title, Description, Due Date, Total Marks), student submission review list. | Publishing assignments. |
| **SS-19** | Upload Exam Marks | `/teacher/upload-results` | Student marks entry roster (Internal Marks, External Marks, Total Marks), submit marks CTA. | Submitting exam marks. |

---

### 5. Stage 4: Librarian Portal Screens

| # | Screen Name | Route / Path | Key Visible Elements | Purpose |
|---|---|---|---|---|
| **SS-20** | Librarian Dashboard | `/librarian/dashboard` | Total books, issued count, overdue count metrics, quick issue/return actions. | Library dashboard overview. |
| **SS-21** | Book Management Catalog | `/librarian/books` | Complete book catalog table, Add New Book modal, Edit/Delete actions, available stock badges. | Managing library catalog. |
| **SS-22** | Issue Book Screen | `/librarian/issue` | Student Roll No lookup, Book ISBN selector, Issue Date, Due Date calculator, Confirm Issue CTA. | Issuing books to students. |
| **SS-23** | Return Book & Fine Screen | `/librarian/return` | Active transaction search, Return Date, Fine Amount calculator, Confirm Return CTA. | Processing returns and fines. |

---

### 6. Stage 5: Office Staff Portal Screens

| # | Screen Name | Route / Path | Key Visible Elements | Purpose |
|---|---|---|---|---|
| **SS-24** | Office Staff Dashboard | `/office/dashboard` | Total collection metrics, pending applications count, scholarship application count. | Office dashboard overview. |
| **SS-25** | Fee Management & Receipting | `/office/fees` | Student fee search, payment entry modal, receipt generator, transaction ledger. | Processing fee payments. |
| **SS-26** | Certificate Application Workflow | `/office/applications` | Pending student requests list, document verification modal, Approve/Reject/Issue status actions. | Processing certificate applications. |
| **SS-27** | MahaDBT Scholarship Tracking | `/office/mahadbt` | Scholarship application tracker (Applicant Name, Category, Sanctioned Amount, Disbursement Status). | Tracking scholarship workflow. |

---

### 7. Stage 6: Examination Department Screens

| # | Screen Name | Route / Path | Key Visible Elements | Purpose |
|---|---|---|---|---|
| **SS-28** | Exam Dept Dashboard | `/exam-dept/dashboard` | Upcoming exams metrics, hall tickets published count, pending results count. | Exam dept dashboard overview. |
| **SS-29** | Exam Schedule Management | `/exam-dept/schedule` | Exam timetable creator (Subject, Exam Date, Time, Room No, Max Marks). | Creating exam schedules. |
| **SS-30** | Hall Ticket Publisher | `/exam-dept/hall-tickets` | Student eligibility checklist, seat number generator, `[ Publish Hall Tickets ]` CTA. | Publishing digital hall tickets. |
| **SS-31** | Result Review & Publishing | `/exam-dept/results` | Department-wise mark audit table, SGPA review, `[ Publish Results ]` CTA. | Publishing official mark sheets. |

---

### 8. Stage 7: Executive Admin Portal Screens

| # | Screen Name | Route / Path | Key Visible Elements | Purpose |
|---|---|---|---|---|
| **SS-32** | Executive Admin Dashboard | `/admin/dashboard` | Master statistics (Students, Faculty, Staff, Depts, Courses), quick user creation CTAs. | Executive admin dashboard. |
| **SS-33** | User Management Table | `/admin/users` | Platform user directory with search/role filters, Active/Inactive status toggle, Delete user CTA. | Managing user accounts. |
| **SS-34** | Create New User Form | `/admin/create-user` | Account creation form (Role selector, Name, Username, Email, Password, Department/Course selection). | Provisioning new accounts. |
| **SS-35** | Credential Management | `/admin/credentials` | User credential reset table, secret question verification, forced password change. | Managing user security. |
| **SS-36** | Department & Calendar Mgmt | `/admin/departments` | Department tree view, HOD assignment, academic calendar event manager. | Administering departments. |
