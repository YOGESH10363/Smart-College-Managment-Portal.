# MONGODB DATABASE SCHEMA SPECIFICATION
## SMART COLLEGE MANAGEMENT SYSTEM

---

### 1. Database Overview
The database layer is constructed using **MongoDB** (NoSQL Document Store) and managed via **Mongoose ODM**. It comprises **27 collections** designed with tenant isolation (`collegeId`) to guarantee data segregation across colleges.

---

### 2. Detailed Collection & Model Definitions

#### 2.1 `colleges` Collection (`College.js`)
- **Purpose:** Stores institution records for multi-tenant college discovery and branding.
- **Fields:**
  - `_id`: ObjectId (Primary Key)
  - `name`: String (Required, Institution Full Name)
  - `shortName`: String (Short Name / Acronym)
  - `collegeCode`: String (Unique, e.g. `NBM-PALGHAR-001`)
  - `city`: String (Required)
  - `district`: String (Required)
  - `university`: String (Affiliated University)
  - `website`: String
  - `isActive`: Boolean (Default: `true`)
  - `createdAt`, `updatedAt`: Date

#### 2.2 `users` Collection (`User.js`)
- **Purpose:** Central authentication collection for all platform user accounts.
- **Fields:**
  - `_id`: ObjectId (Primary Key)
  - `collegeId`: ObjectId (Ref: `College`, Required)
  - `name`: String (Required)
  - `username`: String (Required, Lowercase, Trimmed)
  - `email`: String (Lowercase, Trimmed)
  - `passwordHash`: String (Required, Bcrypt Hashed)
  - `role`: String (Enum: `['student', 'teacher', 'librarian', 'office', 'exam_department', 'admin']`)
  - `status`: String (Enum: `['active', 'inactive']`, Default: `'active'`)
  - `createdAt`, `updatedAt`: Date
- **Indexes:** `{ collegeId: 1, username: 1 }` (Compound Unique Index).

#### 2.3 `students` Collection (`Student.js`)
- **Purpose:** Stores student academic profiles linked to user accounts.
- **Fields:**
  - `_id`: ObjectId (Primary Key)
  - `collegeId`: ObjectId (Ref: `College`, Required)
  - `user`: ObjectId (Ref: `User`, Required)
  - `name`: String (Required)
  - `email`: String
  - `rollNo`: String (Required)
  - `studentId`: String (Unique per college)
  - `department`: String (Required)
  - `course`: String (Required)
  - `semester`: String (Required)
  - `division`: String (Default: `'A'`)
  - `academicYear`: String
  - `phone`: String

#### 2.4 `teachers` Collection (`Teacher.js`)
- **Purpose:** Stores faculty and HOD profiles.
- **Fields:**
  - `_id`: ObjectId (Primary Key)
  - `collegeId`: ObjectId (Ref: `College`, Required)
  - `user`: ObjectId (Ref: `User`, Required)
  - `name`: String (Required)
  - `email`: String
  - `employeeId`: String (Required)
  - `department`: String (Required)
  - `subject`: String
  - `designation`: String (e.g. `Assistant Professor`, `HOD`)
  - `phone`: String

#### 2.5 `staffs` Collection (`Staff.js`)
- **Purpose:** Stores non-teaching staff profiles (Librarian, Office, Exam Dept, Admin).
- **Fields:**
  - `_id`: ObjectId (Primary Key)
  - `collegeId`: ObjectId (Ref: `College`, Required)
  - `user`: ObjectId (Ref: `User`, Required)
  - `name`: String (Required)
  - `staffId`: String (Required)
  - `department`: String
  - `designation`: String

#### 2.6 `attendances` Collection (`Attendance.js`)
- **Purpose:** Stores daily student attendance logs.
- **Fields:**
  - `_id`: ObjectId (Primary Key)
  - `collegeId`: ObjectId (Ref: `College`, Required)
  - `student`: ObjectId (Ref: `Student`)
  - `rollNo`: String (Required)
  - `subject`: String (Required)
  - `date`: String (Required, YYYY-MM-DD)
  - `status`: String (Enum: `['Present', 'Absent']`, Required)
  - `markedBy`: ObjectId (Ref: `User`)
- **Indexes:** `{ collegeId: 1, rollNo: 1, subject: 1, date: 1 }` (Compound Unique Index for duplicate protection).

#### 2.7 `assignments` Collection (`Assignment.js`)
- **Purpose:** Course assignment definitions.
- **Fields:** `collegeId`, `title`, `description`, `department`, `course`, `semester`, `subject`, `teacher` (Ref: `Teacher`), `dueDate`, `totalMarks`.

#### 2.8 `assignmentsubmissions` Collection (`AssignmentSubmission.js`)
- **Purpose:** Student assignment submissions.
- **Fields:** `collegeId`, `assignment` (Ref: `Assignment`), `student` (Ref: `Student`), `submissionDate`, `fileUrl`, `remarks`, `marksObtained`, `status`.

#### 2.9 `notes` Collection (`Note.js`)
- **Purpose:** Digital study materials and PDF notes uploaded by faculty.
- **Fields:** `collegeId`, `title`, `department`, `subject`, `uploadedBy` (Ref: `User`), `fileUrl`, `description`.

#### 2.10 `exams` Collection (`Exam.js`)
- **Purpose:** Examination schedules and definitions.
- **Fields:** `collegeId`, `examName`, `department`, `course`, `semester`, `subject`, `examDate`, `time`, `roomNo`, `totalMarks`.

#### 2.11 `halltickets` Collection (`HallTicket.js`)
- **Purpose:** Published digital hall tickets for students.
- **Fields:** `collegeId`, `student` (Ref: `Student`), `rollNo`, `examName`, `seatNo`, `examCenter`, `timetable` (Array of exam subjects & dates), `status` (`['Draft', 'Published']`).

#### 2.12 `results` Collection (`Result.js`)
- **Purpose:** Student semester examination mark sheets and SGPA records.
- **Fields:** `collegeId`, `student` (Ref: `Student`), `rollNo`, `semester`, `subjects` (Array of subject marks), `totalMarks`, `marksObtained`, `percentage`, `sgpa`, `status` (`['Pass', 'Fail', 'Pending']`).

#### 2.13 `fees` Collection (`Fee.js`)
- **Purpose:** Student fee ledger records and transaction history.
- **Fields:** `collegeId`, `student` (Ref: `Student`), `rollNo`, `academicYear`, `totalAmount`, `paidAmount`, `dueAmount`, `status` (`['Paid', 'Partial', 'Pending']`), `receipts` (Array of receipt transactions).

#### 2.14 `books` Collection (`Book.js`)
- **Purpose:** Library catalog records.
- **Fields:** `collegeId`, `title`, `author`, `isbn`, `category`, `totalCopies`, `availableCopies`, `shelfLocation`.

#### 2.15 `librarytransactions` Collection (`LibraryTransaction.js`)
- **Purpose:** Circulation tracking (Issue, Return, Fine).
- **Fields:** `collegeId`, `book` (Ref: `Book`), `student` (Ref: `Student`), `issueDate`, `dueDate`, `returnDate`, `fineAmount`, `status` (`['Issued', 'Returned', 'Overdue']`).

#### 2.16 `applications` Collection (`Application.js`)
- **Purpose:** Online student certificate requests.
- **Fields:** `collegeId`, `student` (Ref: `Student`), `type` (e.g. `Leaving Certificate`, `Bonafide`), `reason`, `status` (`['Submitted', 'Under Review', 'Approved', 'Rejected', 'Issued']`), `remarks`.

#### 2.17 `departments` Collection (`Department.js`)
- **Fields:** `collegeId`, `name`, `code`, `hod` (Ref: `Teacher`).

#### 2.18 `courses` Collection (`Course.js`)
- **Fields:** `collegeId`, `name`, `code`, `department` (Ref: `Department`).

#### 2.19 `subjects` Collection (`Subject.js`)
- **Fields:** `collegeId`, `name`, `code`, `course` (Ref: `Course`), `semester`.

#### 2.20 `notices` Collection (`Notice.js`)
- **Fields:** `collegeId`, `title`, `content`, `category`, `targetRole`, `postedBy` (Ref: `User`).

#### 2.21 `notifications` Collection (`Notification.js`)
- **Fields:** `collegeId`, `recipient` (Ref: `User`), `title`, `message`, `isRead`.

#### 2.22 `events` Collection (`Event.js`)
- **Fields:** `collegeId`, `title`, `description`, `eventDate`, `venue`, `organizer`.

#### 2.23 `timetables` Collection (`Timetable.js`)
- **Fields:** `collegeId`, `department`, `course`, `semester`, `schedule`.

#### 2.24 `feedbacks` Collection (`Feedback.js`)
- **Fields:** `collegeId`, `user` (Ref: `User`), `feedbackText`, `rating`.

#### 2.25 `supporttickets` Collection (`SupportTicket.js`)
- **Fields:** `collegeId`, `user` (Ref: `User`), `subject`, `description`, `status`.

#### 2.26 `profilechangerequests` Collection (`ProfileChangeRequest.js`)
- **Fields:** `collegeId`, `user` (Ref: `User`), `requestedChanges`, `status`.

#### 2.27 `credentialrecoveries` Collection (`CredentialRecovery.js`)
- **Fields:** `collegeId`, `user` (Ref: `User`), `secretQuestion`, `secretAnswerHash`.
