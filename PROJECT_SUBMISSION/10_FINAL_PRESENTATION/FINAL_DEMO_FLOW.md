# FINAL LIVE DEMO WALKTHROUGH FLOW
## SMART COLLEGE MANAGEMENT SYSTEM

---

### 1. Overview
This document outlines the recommended **8–12 minute live demonstration script** for examiners and project evaluators.

---

### 2. Step-by-Step Live Demo Script

#### Step 1: Universal College Discovery & Selection (1 Minute)
1. Open browser at `http://localhost:3000/`.
2. Demonstrate the active college counter badge (`91+ Active Colleges`).
3. Use the search bar to filter by name: type `"Mehta"` or `"Bordi"`.
4. Filter by District: select `"Palghar"`.
5. Select **Gokhale Education Society's N.B. Mehta (Valwada) Science College**.
6. Show the selected college preview card and click **`ENTER COLLEGE PORTAL →`**.

#### Step 2: College Portal & Authentication (1 Minute)
1. Show the institution banner and 4-step progress tracker.
2. Expand the **`🔑 Quick Demo Credentials`** accordion.
3. Click **`👩‍🏫 Teacher`** (`teacher` / `1234`).
4. Click **`🔒 Login to N.B. Mehta Science College`**.

#### Step 3: Teacher Portal — Attendance Marking (2 Minutes)
1. Navigate to **Teacher Dashboard ➔ Mark Attendance**.
2. Select Class Filters:
   - Department: `Information Technology`
   - Course: `BSc IT`
   - Semester: `Semester V`
   - Division: `A`
   - Subject: `Advanced Web Development`
   - Date: Today's Date
3. Click **`[ 🔍 Load Students ]`**.
4. Show the loaded student roster table (`Roll 101: Rahul Sharma`, etc.).
5. Toggle student status or click **`[ ✅ Mark All Present ]`**.
6. Click **`[ 💾 Save Attendance ]`** and observe the success notification.
7. Click Logout.

#### Step 4: Student Portal — Real-Time Percentage Sync (2 Minutes)
1. Log in as **`🧑‍🎓 Student`** (`student` / `1234`).
2. Show the **Student Dashboard** metrics cards.
3. Open **Attendance** screen (`/student/attendance`).
4. Point out the updated subject-wise attendance percentage breakdown (`Advanced Web Development`).
5. Open **Exam & Hall Ticket** screen (`/student/hall-ticket`) and demonstrate the printable digital Hall Ticket.
6. Open **Results** screen (`/student/results`) and demonstrate the SGPA mark sheet.
7. Open **Fees & Receipts** screen (`/student/fees`) and show the fee receipt modal.
8. Click Logout.

#### Step 5: Librarian Portal — Book Circulation (1.5 Minutes)
1. Log in as **`📚 Librarian`** (`librarian` / `1234`).
2. Show **Book Management** catalog table.
3. Demonstrate issuing a book to roll number `NBMS-STU-001`.
4. Show the updated available copies stock count.
5. Click Logout.

#### Step 6: Office Staff Portal — Fee & Application Workflow (1.5 Minutes)
1. Log in as **`🏢 Office Staff`** (`office` / `1234`).
2. Open **Application Workflow** (`/office/applications`).
3. Show pending student certificate requests (e.g. Bonafide Certificate).
4. Click **Approve / Issue** to progress application status.
5. Open **Fee Management** (`/office/fees`) and demonstrate payment entry.
6. Click Logout.

#### Step 7: Exam Dept & Executive Admin Control (2 Minutes)
1. Log in as **`⚙️ Executive Admin`** (`admin` / `1234`).
2. Show **User Management** (`/admin/users`) directory.
3. Point out Active/Inactive user controls and credential recovery options.
4. Explain **Multi-College Tenant Security**:
   - Demonstrate that attempting to log into a different college portal with N.B. Mehta credentials returns **HTTP 403 Forbidden** (`"This account does not belong to the selected college."`).
5. Conclude the demonstration.
