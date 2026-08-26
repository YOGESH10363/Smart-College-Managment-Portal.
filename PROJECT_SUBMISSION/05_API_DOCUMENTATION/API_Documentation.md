# REST API DOCUMENTATION
## SMART COLLEGE MANAGEMENT SYSTEM

---

### 1. API Architecture Overview
The backend API is RESTful, built with Express.js, and uses JSON for request and response payloads.
- **Base URL:** `/api`
- **Tenant Context Headers:**
  - `x-college-id`: MongoDB ObjectId string of the target college.
  - `x-user-id`: Authenticated User ObjectId string.
  - `x-user-role`: Authenticated User Role (`student`, `teacher`, `librarian`, `office`, `exam_department`, `admin`).

---

### 2. Endpoints Reference

#### 2.1 Authentication & College Management (`/api/auth`, `/api/colleges`)

| Method | Endpoint | Allowed Roles | Description |
|---|---|---|---|
| `POST` | `/api/auth/login` | Public | Authenticates user with `{ role, username, password, collegeId }`. Returns user object & profile link. |
| `POST` | `/api/auth/forgot-username` | Public | Recovers forgotten Login ID via verified email / mobile. |
| `POST` | `/api/auth/forgot-password` | Public | Verifies secret question and resets user password. |
| `GET` | `/api/colleges` | Public | Searches and lists verified colleges (`?search=...&district=...&limit=300`). |
| `GET` | `/api/colleges/:id` | Public | Fetches detailed institution metadata by ID. |

#### 2.2 Student & Teacher Management (`/api/students`, `/api/teachers`, `/api/admin/students`, `/api/admin/teachers`)

| Method | Endpoint | Allowed Roles | Description |
|---|---|---|---|
| `GET` | `/api/students` | Teacher, Staff, Admin | Fetches class student rosters (`?department=...&course=...&semester=...`). |
| `GET` | `/api/students/profile` | Student | Fetches currently logged-in student's complete academic profile. |
| `POST` | `/api/admin/students` | Admin | Creates new student account and profile record. |
| `POST` | `/api/admin/teachers` | Admin | Creates new teacher account and profile record. |

#### 2.3 Attendance Module (`/api/attendance`)

| Method | Endpoint | Allowed Roles | Description |
|---|---|---|---|
| `POST` | `/api/attendance/mark` | Teacher | Submits or updates class attendance roster. Upserts by `{ collegeId, rollNo, subject, date }`. |
| `GET` | `/api/attendance/student` | Student | Fetches logged-in student's subject-wise attendance logs and percentage breakdown. |
| `GET` | `/api/attendance/report` | Teacher, Admin | Generates class attendance summary report. |

#### 2.4 Assignments & Study Notes (`/api/assignments`, `/api/assignment-submissions`, `/api/notes`)

| Method | Endpoint | Allowed Roles | Description |
|---|---|---|---|
| `POST` | `/api/assignments` | Teacher | Creates new assignment with title, due date, description, and total marks. |
| `GET` | `/api/assignments` | Student, Teacher | Lists assignments for enrolled department/course/semester. |
| `POST` | `/api/assignment-submissions` | Student | Submits completed assignment document or link. |
| `POST` | `/api/notes` | Teacher | Uploads study note PDF/document resource. |
| `GET` | `/api/notes` | Student, Teacher | Lists digital notes filtered by department and subject. |

#### 2.5 Examination & Results (`/api/exams`, `/api/hall-tickets`, `/api/results`)

| Method | Endpoint | Allowed Roles | Description |
|---|---|---|---|
| `POST` | `/api/exams` | Exam Dept | Schedules new examination session. |
| `POST` | `/api/hall-tickets/publish` | Exam Dept | Generates and publishes official digital Hall Tickets for a student batch. |
| `GET` | `/api/hall-tickets/student` | Student | Fetches published Hall Ticket for the logged-in student. |
| `POST` | `/api/results/upload` | Teacher, Exam Dept | Submits internal or semester examination marks. |
| `POST` | `/api/results/publish` | Exam Dept, Admin | Publishes official semester mark sheets and SGPA records. |
| `GET` | `/api/results/student` | Student | Fetches semester mark sheets and result status for student. |

#### 2.6 Library Management (`/api/library`, `/api/books`)

| Method | Endpoint | Allowed Roles | Description |
|---|---|---|---|
| `GET` | `/api/books` | All Roles | Lists library catalog with search and availability status. |
| `POST` | `/api/books` | Librarian | Adds new book to library catalog. |
| `POST` | `/api/library/issue` | Librarian | Issues book to student roll number and updates available copies. |
| `POST` | `/api/library/return` | Librarian | Processes book return, calculates overdue fines, and restores book stock. |

#### 2.7 Fee Management & Online Applications (`/api/fees`, `/api/applications`)

| Method | Endpoint | Allowed Roles | Description |
|---|---|---|---|
| `GET` | `/api/fees/student` | Student | Fetches student fee ledger, total due, and payment receipt history. |
| `POST` | `/api/fees/pay` | Office, Student | Records fee transaction and generates printable payment receipt. |
| `POST` | `/api/applications` | Student | Submits online certificate application (Bonafide, Leaving, etc.). |
| `GET` | `/api/applications/workflow` | Office | Lists pending student applications for review and approval workflow. |
| `PATCH` | `/api/applications/:id/status` | Office | Updates application status (`Approved`, `Rejected`, `Issued`). |

#### 2.8 System Administration & Notices (`/api/users`, `/api/notices`, `/api/departments`)

| Method | Endpoint | Allowed Roles | Description |
|---|---|---|---|
| `GET` | `/api/users` | Admin | Lists platform users with tenant, status, and role filters. |
| `POST` | `/api/users/create` | Admin | Creates new user account for any designated role. |
| `POST` | `/api/notices` | Teacher, Admin | Posts official academic or campus notice. |
| `GET` | `/api/notices` | All Roles | Fetches notices targeted to user role and college. |
| `GET` | `/api/departments` | All Roles | Lists college departments and academic courses. |
