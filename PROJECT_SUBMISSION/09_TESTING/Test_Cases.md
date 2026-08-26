# TEST CASES SPECIFICATION
## SMART COLLEGE MANAGEMENT SYSTEM

---

### 1. Test Suite Overview
This specification details the functional, security, CRUD, and multi-tenant isolation test cases evaluated for the Smart College Management System.

---

### 2. Comprehensive Test Cases Table

| Test ID | Module | Test Scenario | Precondition | Input Data | Expected Result | Verified Status |
|---|---|---|---|---|---|---|
| **TC-AUTH-01** | Authentication | Select College & Login as Student | Valid student account exists in DB | `role: student`, `username: student`, `password: 1234` | Authenticates successfully (200 OK) & redirects to `/student/dashboard`. | **PASS** (Verified) |
| **TC-AUTH-02** | Authentication | Login as Teacher | Valid teacher account exists | `role: teacher`, `username: teacher`, `password: 1234` | Authenticates successfully (200 OK) & redirects to `/teacher/dashboard`. | **PASS** (Verified) |
| **TC-AUTH-03** | Authentication | Login as Librarian | Valid librarian account exists | `role: librarian`, `username: librarian`, `password: 1234` | Authenticates successfully (200 OK) & redirects to `/librarian/dashboard`. | **PASS** (Verified) |
| **TC-AUTH-04** | Authentication | Login as Office Staff | Valid office account exists | `role: office`, `username: office`, `password: 1234` | Authenticates successfully (200 OK) & redirects to `/office/dashboard`. | **PASS** (Verified) |
| **TC-AUTH-05** | Authentication | Login as Exam Officer | Valid exam account exists | `role: exam_department`, `username: exam_department`, `password: 1234` | Authenticates successfully (200 OK) & redirects to `/exam-dept/dashboard`. | **PASS** (Verified) |
| **TC-AUTH-06** | Authentication | Login as Admin | Valid admin account exists | `role: admin`, `username: admin`, `password: 1234` | Authenticates successfully (200 OK) & redirects to `/admin/dashboard`. | **PASS** (Verified) |
| **TC-AUTH-07** | Authentication | Invalid Password Rejection | Valid username, wrong pass | `username: student`, `password: wrongpass` | Returns HTTP 401 Unauthorized with "Invalid Username or Password". | **PASS** (Verified) |
| **TC-AUTH-08** | Authentication | Wrong Role Selection | Valid user, wrong role | `role: admin`, `username: student`, `password: 1234` | Returns HTTP 401 Unauthorized with "Selected role does not match this account". | **PASS** (Verified) |
| **TC-SEC-01** | Multi-College Security | Cross-College Login Block | Account created for College A | User tries logging into College B portal | Returns HTTP 403 Forbidden with "This account does not belong to the selected college". | **PASS** (Verified) |
| **TC-SEC-02** | Multi-College Security | Tenant Data Scoping | User authenticated under College A | Request carries `x-college-id: College_A_ID` | API returns only records matching `collegeId: College_A_ID`. Data from College B is inaccessible. | **PASS** (Verified) |
| **TC-ATT-01** | Attendance | Roster Loading | Teacher logged in | `Department: IT`, `Course: BSc IT`, `Semester: V`, `Division: A` | Loads all matching students with roll numbers and names. | **PASS** (Verified) |
| **TC-ATT-02** | Attendance | Mark Attendance | Roster loaded | Toggle `Roll 101: Present`, `Roll 102: Absent` | Attendance saved/upserted in MongoDB without duplicates. | **PASS** (Verified) |
| **TC-ATT-03** | Attendance | Student Percentage Sync | Attendance saved by teacher | Student logs into `/student/attendance` | Dynamic percentage `(Present/Total)*100` calculated and updated in real-time. | **PASS** (Verified) |
| **TC-EXAM-01** | Examination | Publish Hall Ticket | Exam schedule defined | Exam Officer clicks `Publish Hall Ticket` | Hall Ticket generated in DB and accessible under `/student/hall-ticket`. | **PASS** (Verified) |
| **TC-EXAM-02** | Examination | Publish Result | Exam marks uploaded | Exam Officer clicks `Publish Results` | Results published with SGPA calculation and accessible under `/student/results`. | **PASS** (Verified) |
| **TC-LIB-01** | Library | Issue Book | Book in stock | `RollNo: NBMS-STU-001`, `ISBN: 978-0131103627` | Transaction created, `availableCopies` decremented by 1. | **PASS** (Verified) |
| **TC-LIB-02** | Library | Return Book | Active issued transaction | Librarian clicks `Process Return` | Return date logged, overdue fine calculated, `availableCopies` incremented by 1. | **PASS** (Verified) |
| **TC-FEE-01** | Fee Management | Record Fee Payment | Student fee record exists | `PaymentAmount: 5000`, `Ref: TXN998822` | `paidAmount` updated, `dueAmount` reduced, payment receipt generated. | **PASS** (Verified) |
| **TC-APP-01** | Certificate App | Submit & Approve Workflow | Student submits certificate request | `Type: Bonafide Certificate`, `Reason: Bank Account` | Application created as `Submitted` ➔ Office approves ➔ Status updates to `Approved/Issued`. | **PASS** (Verified) |
| **TC-ADM-01** | User Creation | Create New User Account | Admin logged in | `Role: Teacher`, `Username: teacher_new`, `Password: 1234` | User and Teacher profile documents created in MongoDB under target `collegeId`. | **PASS** (Verified) |
