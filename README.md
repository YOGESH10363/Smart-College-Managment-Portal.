# Smart College Management Portal (MERN Stack Mini Project)

🎓 **Academic Practical Project for BSc IT / Computer Science**  
**Institution Identity:** Gokhale Education Society's N.B. Mehta (Valwada) Science College, Bordi - 401701

---

## 📌 Project Overview
The **Smart College Management Portal** is a full-stack MERN (MongoDB, Express.js, React.js, Node.js) web application transformed from a static college portal design. It preserves the exact visual identity (purple/pink gradient background, glassmorphism login card, college banner, rounded cards, hover animations) while implementing real database-backed role-based dashboards for **Students**, **Teachers**, and **Admins**.

---

## 🛠️ Technology Stack
- **Frontend:** React.js (Vite), React Router DOM v6, Axios, JSX, CSS3 (Gradient & Glassmorphism animations)
- **Backend:** Node.js, Express.js REST APIs, CORS, Dotenv
- **Database:** MongoDB + Mongoose ODM (with automatic self-seeding & MongoMemoryServer fallback)
- **Package Manager:** npm

---

## 🔑 Demo Viva Credentials

| Role | Username | Password | Access Scope |
| :--- | :--- | :--- | :--- |
| 🧑‍🎓 **Student** | `student` | `1234` | View Attendance %, Notes, Exam Results, Assignments, Timetable, Notices, Submit Feedback |
| 👩‍🏫 **Teacher** | `teacher` | `1234` | Mark Attendance, Upload Notes, Create Assignments, Upload Results, Student List CRUD, Post Notices |
| 🏛️ **Admin** | `admin` | `1234` | Dashboard Analytics, Manage Students & Faculty, Publish Exam Results, System Overview |

---

## 📁 Project Folder Structure

```
smart-college-portal/
├── client/                      # React Frontend (Vite)
│   ├── public/
│   │   └── banner.png           # Preserved College Banner
│   ├── src/
│   │   ├── components/          # Reusable Components (BannerHeader, Navbar, DashboardCard, ProtectedRoute, StatCard)
│   │   ├── context/             # AuthContext (Role & session management)
│   │   ├── pages/               # Login, Student, Teacher, & Admin Pages
│   │   │   ├── student/         # Attendance, Notes, Results, Assignments, Timetable, Notices, Profile, Feedback
│   │   │   ├── teacher/         # StudentList (Real CRUD), MarkAttendance, UploadNotes, UploadResults, PostNotice
│   │   │   └── admin/           # AdminDashboard (Metrics), PublishResults
│   │   ├── services/            # Centralized Axios Configuration (`api.js`)
│   │   ├── App.jsx              # Client-side Router Setup
│   │   ├── index.css            # Signature Gradient & Glassmorphism CSS
│   │   └── main.jsx
│   └── package.json
├── server/                      # Express Backend
│   ├── config/                  # Database Connection (`db.js`)
│   ├── controllers/             # Request Handler Logic (Student, Attendance, Result, etc.)
│   ├── models/                  # Mongoose ODM Schemas (User, Student, Teacher, Attendance, Result, etc.)
│   ├── routes/                  # Express REST API Routes
│   ├── scripts/                 # Seed Script (`seedData.js`)
│   ├── server.js                # Server Entry Point
│   └── package.json
├── SYLLABUS_MAPPING.md          # Practical to Code Mapping Document
├── POSTMAN_TESTING.md           # Postman Endpoints Documentation
└── README.md                    # Project Manual
```

---

## 🚀 How to Run the Application

### 1. Installation
Run the following command in the project root to install dependencies for both client and server:
```bash
npm run install:all
```

### 2. Start Backend Server
```bash
cd server
npm run dev
```
*(The server runs at `http://localhost:5000`. If local MongoDB is running, it connects to it; otherwise it initializes MongoMemoryServer and auto-seeds initial data automatically!)*

### 3. Start Frontend Client
In a new terminal window:
```bash
cd client
npm run dev
```
*(Open your browser at `http://localhost:5173`)*

---

## 📚 Syllabus Concepts Demonstrated
1. **JavaScript ES6:** Arrow Functions, Template Literals, Destructuring, Object Literals.
2. **Array Higher-Order Functions:**
   - `map()`: Dynamic rendering of Student Tables, Cards, Notices, Timetable.
   - `filter()`: Live search filtering on Student Management, Notices, and Attendance.
   - `reduce()`: Meaningful academic calculations for overall attendance percentage and GPA / average marks.
3. **React Core:** JSX, Functional Components, Reusable Props (`DashboardCard`), `useState` Form State.
4. **React Router & Context:** Client-side Routing, `ProtectedRoute` role authorization, `AuthContext`.
5. **Axios Client:** Centralized HTTP requests (`GET`, `POST`, `PUT`, `DELETE`).
6. **Express REST APIs:** Modular Router architecture with CORS and JSON parsing.
7. **MongoDB Mongoose:** Structured ODM schemas with real CRUD operations on Student records.

---

## 📄 Academic Deliverables
- [`SYLLABUS_MAPPING.md`](file:///c:/Users/YOGESH/Desktop/website/SYLLABUS_MAPPING.md) — Comprehensive practical mapping table.
- [`POSTMAN_TESTING.md`](file:///c:/Users/YOGESH/Desktop/website/POSTMAN_TESTING.md) — REST API request payloads and cURL commands.
