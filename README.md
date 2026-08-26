# SMART COLLEGE MANAGEMENT SYSTEM
## Multi-Tenant Educational ERP Platform (MERN Stack + Vercel)

---

### 🏛️ Project Overview
The **Smart College Management System** is a enterprise-grade, multi-tenant Educational Resource Planning (ERP) platform designed for autonomous higher education institutions. Built on the MERN stack (MongoDB, Express.js, React.js, Node.js), it provides centralized digital governance while maintaining **100% strict multi-college tenant data isolation**.

---

### ✨ Key Features & User Dashboards
- **Universal College Landing Page:** Multi-college selection with search, district filters (Palghar, Mumbai, Thane), and category filters.
- **Strict Multi-Tenant Portal:** College-specific login authentication enforcing `collegeId + username + role + password`.
- **7 Specialized User Roles:**
  1. **Student:** Attendance percentage sync, Hall Tickets, Results, Fees, Library, Applications.
  2. **Teacher / Faculty:** Class roster loading, Smart attendance marking, Notes upload, Assignments, Results upload.
  3. **Librarian:** Catalog management, Book issuing/returning, Overdue fine calculation.
  4. **Office Staff:** Fee ledger entry, Certificate application workflow, MAHADBT scholarship tracking.
  5. **Exam Department:** Examination timetables, Hall Ticket publishing, Result approval & publishing.
  6. **HOD (Head of Department):** Departmental oversight & faculty communication directory.
  7. **Executive Admin:** User provisioning, Active/Inactive toggles, Credential recovery, System reports.

---

### 🛠️ Technology Stack
- **Frontend:** React.js, React Router v6, Axios, Context API, Vite
- **Backend:** Node.js, Express.js REST Framework
- **Database:** MongoDB, Mongoose ODM (27 Collection Schemas)
- **Deployment:** Vercel (Frontend & Serverless Express Functions) / MongoDB Atlas (Cloud Database)

---

### 💻 Local Laptop Development Setup

#### 1. Prerequisites
- Node.js (v18+ recommended)
- Local MongoDB Service (running on `mongodb://127.0.0.1:27017`)

#### 2. Running Backend Server
```bash
cd server
npm install
npm run dev
# Server runs on http://localhost:5000
```

#### 3. Running React Frontend
```bash
cd client
npm install
npm run dev
# Frontend runs on http://localhost:3000
```

---

### ☁️ Production Deployment (Vercel + MongoDB Atlas)

#### 1. MongoDB Atlas Setup
1. Create a cluster on [MongoDB Atlas](https://www.mongodb.com/cloud/atlas).
2. Create a Database User and Network Access rule (`0.0.0.0/0` for cloud deployment).
3. Copy your connection string (`mongodb+srv://user:pass@cluster.mongodb.net/smart_college_db`).

#### 2. Safe Data Migration from Local to Atlas
```bash
# Export local MongoDB collections to Extended JSON dump
node server/scripts/exportLocalDB.js

# Import dump into MongoDB Atlas
$env:ATLAS_MONGO_URI="your_mongodb_atlas_connection_string"
node server/scripts/importToAtlas.js

# Verify record count match between Local & Atlas
node server/scripts/verifyMigration.js
```

#### 3. Vercel Environment Variables Configuration
In Vercel Dashboard ➔ Project Settings ➔ Environment Variables, add:
- `MONGODB_URI` = `your_mongodb_atlas_connection_string`
- `NODE_ENV` = `production`
- `JWT_SECRET` = `your_production_jwt_secret`
- `VITE_API_URL` = `/api`

---

### 🔑 Default Demo Login Credentials (N.B. Mehta Science College)

**Target College:** Gokhale Education Society's N.B. Mehta (Valwada) Science College, Bordi (`collegeId: 6a8d0a5dbda3501e8688cfa7`)

| Role | Username | Password | User Name |
|---|---|---|---|
| **Student** | `student` | `1234` | Rahul Sharma |
| **Teacher** | `teacher` | `1234` | Prof. Anjali Patel |
| **Librarian** | `librarian` | `1234` | Mr. Ramesh Joshi |
| **Office Staff** | `office` | `1234` | Mrs. Sunita Kulkarni |
| **Exam Dept** | `exam_department` | `1234` | Exam Controller Officer |
| **Admin** | `admin` | `1234` | Principal Executive Admin |
| **HOD (IT/CS)** | `hod_it` | `1234` | Demo IT/CS HOD |

---

### 📑 REST API Endpoint Summary

- **Health Check:** `GET /api/health`
- **Colleges Dataset:** `GET /api/colleges?limit=300`
- **Authentication:** `POST /api/auth/login`
- **Attendance:** `GET /api/attendance/roster`, `POST /api/attendance/mark`
- **Exams & Hall Tickets:** `GET /api/exams`, `GET /api/hall-tickets/student`
- **Results:** `GET /api/results/student`, `POST /api/results/upload`
- **Library:** `GET /api/books`, `POST /api/library/issue`, `POST /api/library/return`
- **Applications:** `GET /api/applications`, `POST /api/applications/apply`
- **Fees:** `GET /api/fees/student`, `POST /api/fees/pay`

---

### 🛠️ Troubleshooting

- **"Unable to load colleges"**: Ensure `GET /api/health` returns `{ status: "ok", database: "connected" }`.
- **Cross-College Login Error**: Ensure the selected portal matches the account's registered `collegeId`.
