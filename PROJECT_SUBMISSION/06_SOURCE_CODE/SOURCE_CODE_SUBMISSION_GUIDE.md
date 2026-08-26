# SOURCE CODE SUBMISSION GUIDE & CODEBASE CHECKLIST
## SMART COLLEGE MANAGEMENT SYSTEM

---

### 1. Source Code Architecture & Structure

The repository is structured as a decoupled full-stack MERN application:

```
website/
├── client/                     # Frontend React Single-Page Application (Vite/React)
│   ├── public/                 # Static assets, branding icons, HTML template
│   ├── src/
│   │   ├── assets/             # CSS styles, logos, UI assets
│   │   ├── components/         # Reusable UI components (Sidebar, Header, Cards, Modals)
│   │   ├── context/            # React Context API state providers (AuthContext.jsx)
│   │   ├── pages/              # Role-based page views
│   │   │   ├── admin/          # Admin portal screens (UserMgmt, AddStudent, AddTeacher, etc.)
│   │   │   ├── auth/           # ForgotPassword.jsx, ForgotUsername.jsx
│   │   │   ├── exam_dept/      # Exam department screens (HallTicketPublisher, Results, etc.)
│   │   │   ├── librarian/      # BookManagement, IssueBook, ReturnBook
│   │   │   ├── office/         # FeeManagement, ApplicationWorkflow, MahadbtManagement
│   │   │   ├── student/        # Student dashboard, Attendance, Results, Fees, Library
│   │   │   ├── teacher/        # MarkAttendance, UploadNotes, CreateAssignment, UploadResults
│   │   │   ├── CollegePortal.jsx # Institution login portal
│   │   │   └── LandingPage.jsx   # Universal college selector landing page
│   │   ├── services/           # Axios HTTP client configuration & interceptors (api.js)
│   │   ├── App.jsx             # Main Application router & layout controller
│   │   └── main.jsx            # React root DOM renderer
│   ├── package.json            # Client dependencies & Vite build scripts
│   └── vite.config.js          # Vite build & proxy configuration
│
└── server/                     # Backend Node.js & Express.js REST API Server
    ├── config/                 # Database connection logic (db.js)
    ├── controllers/            # Controller business logic (authController, studentController, etc.)
    ├── middleware/             # Auth & tenant interceptor middleware (authMiddleware.js)
    ├── models/                 # 27 Mongoose schema model definitions (User, Student, College, etc.)
    ├── routes/                 # Express REST API routes definitions
    ├── utils/                  # Tenant helper functions (tenantHelper.js)
    ├── index.js                # Server entry point & Express app configuration
    └── package.json            # Server dependencies & launch scripts
```

---

### 2. Key Component Responsibilities

#### 2.1 Frontend Modules
- **`AuthContext.jsx`:** Provides global user session state, login methods, and local storage persistence.
- **`api.js`:** Centralized Axios instance with request interceptors attaching `x-college-id`, `x-user-id`, and `x-user-role`.
- **`LandingPage.jsx`:** Universal landing page with multi-college filter directory.
- **`CollegePortal.jsx`:** Multi-tenant institution login portal with role selection.

#### 2.2 Backend Modules
- **`db.js`:** MongoDB connection initializer using Mongoose.
- **`tenantHelper.js`:** Utilities (`getTenantFilter`, `extractCollegeId`, `verifyTenantAccess`) for multi-college scoping.
- **`authController.js`:** Authentication, Bcrypt password verification, and role resolution.
- **`attendanceController.js`:** Attendance roster loading, marking, and percentage calculation.

---

### 3. Source Code Submission Checklist

- [x] **`client/` folder:** Complete React single-page frontend application.
- [x] **`server/` folder:** Complete Node.js / Express REST API backend.
- [x] **`package.json` (Client & Server):** Verified dependency manifests and build scripts.
- [x] **Configuration Files:** `vite.config.js`, `.gitignore`, `db.js`.
- [x] **Mongoose Models (27 Files):** All schema definitions with `collegeId` scoping.
- [x] **Express Controllers (31 Files):** REST API endpoints implementing CRUD workflows.
- [x] **React Components & Pages (50+ Files):** Role-tailored dashboards and feature screens.
- [x] **Documentation Artifacts:** Comprehensive academic documentation suite in `PROJECT_SUBMISSION/`.

---

### 4. Security & Environment Variable Safety Notice
> **IMPORTANT SECURITY DIRECTIVE:**
> In accordance with academic and industrial security standards:
> - No hardcoded production database passwords, JWT secrets, or cloud API credentials are contained in submitted code files.
> - Development environment configuration is managed via `.env.example` templates.
> - Hashed credentials in MongoDB use Bcrypt with salt factor 10.
