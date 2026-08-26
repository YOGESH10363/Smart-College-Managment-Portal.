# SMART COLLEGE MANAGEMENT SYSTEM
## MULTI-TENANT EDUCATIONAL ERP PLATFORM

---

### 1. Project Overview
The **Smart College Management System** is a SaaS-level multi-tenant Educational Resource Planning (ERP) platform built on the MERN stack (MongoDB, Express.js, React.js, Node.js). It provides customized, role-based web portals for **Students, Teachers/Faculty, Librarians, Office Staff, Exam Department Officers, HODs, and Executive Administrators**, while maintaining multi-college data isolation across autonomous academic institutions.

---

### 2. Key Features

- **Universal Multi-Tenant College Discovery:** Search and discover affiliated colleges across districts.
- **7 Role-Based User Dashboards:** Customized interfaces and tools for each academic role.
- **Smart Student Attendance:** Real-time percentage tracking, class rosters, and bulk attendance marking.
- **Course Material & Assignment Hub:** Upload digital PDF notes and manage student assignment submissions.
- **Examination & Result Management:** Exam scheduling, digital Hall Ticket publishing, and SGPA result mark sheets.
- **Library Circulation System:** Catalog management, book issue/return tracking, renewals, and overdue fines.
- **Fee Management & Receipts:** Track student fee ledgers, process concessions, and generate printable payment receipts.
- **Digital Application Workflow:** Online requests for Leaving Certificates, Bonafide Certificates, and Transcripts.
- **Executive Administration:** User creation, student/teacher directories, credential recovery, and department management.

---

### 3. Technology Stack

- **Frontend:** React.js, React Router DOM v6, Axios, Context API, CSS3
- **Backend:** Node.js, Express.js REST API
- **Database:** MongoDB Community / MongoDB Atlas with Mongoose ODM
- **Security:** BcryptJS password hashing, tenant-header security interceptors

---

### 4. Installation & Setup Instructions

#### Prerequisites
- **Node.js:** v18.0.0 or higher
- **npm:** v9.0.0 or higher
- **MongoDB:** MongoDB Server running locally on port 27017 or a valid MongoDB Atlas connection string.

#### 1. Backend Server Setup
```bash
# Navigate to server directory
cd server

# Install dependencies
npm install

# Start development server
npm run dev
# Server will run at http://localhost:5000
```

#### 2. Frontend React Client Setup
```bash
# Open a new terminal and navigate to client directory
cd client

# Install dependencies
npm install

# Start Vite development server
npm run dev
# Client will run at http://localhost:3000
```

---

### 5. Application URLs

- **Universal Landing Page:** `http://localhost:3000/`
- **College Selection Portal:** `http://localhost:3000/college/:collegeId`
- **Backend REST API:** `http://localhost:5000/api`

---

### 6. Demo Accounts & Credentials

For evaluation and demonstration, default accounts exist for **N.B. Mehta (Valwada) Science College**:

| Role Name | Username | Password | Default Staff / Student ID | Access Level |
|---|---|---|---|---|
| **Student** | `student` | `1234` | `NBMS-STU-001` | Student Dashboard & Features |
| **Teacher** | `teacher` | `1234` | `NBMS-TCH-001` | Faculty Attendance & Class Hub |
| **Librarian** | `librarian` | `1234` | `NBMS-LIB-001` | Library Catalog & Circulation |
| **Office Staff** | `office` | `1234` | `NBMS-OFF-001` | Fees, Receipts & Applications |
| **Exam Dept** | `exam_department` | `1234` | `NBMS-EXAM-001` | Exams, Hall Tickets & Results |
| **Admin** | `admin` | `1234` | `NBMS-ADM-001` | Executive Master Control |
| **HOD (IT/CS)** | `hod_it` | `1234` | `NBMS-HOD-001` | HOD Departmental Oversight |

---

### 7. Troubleshooting Common Issues

- **MongoDB Connection Error:** Ensure MongoDB service is running locally (`mongod`) or update your `MONGO_URI` in `server/config/db.js`.
- **Port Conflict (5000 / 3000):** If port 5000 or 3000 is occupied, terminate existing Node processes via Task Manager or update `PORT` configuration.
- **Tenant Header Warning:** Ensure `x-college-id` is stored in session storage or passed via the college portal route.
