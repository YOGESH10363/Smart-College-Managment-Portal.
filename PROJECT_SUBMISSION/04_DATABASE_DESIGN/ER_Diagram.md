# ENTITY-RELATIONSHIP (ER) DIAGRAM & ARCHITECTURE
## SMART COLLEGE MANAGEMENT SYSTEM

---

### 1. Multi-Tenant Entity Relationship Diagram (Text/ASCII Format)

```
                       +-----------------------------------+
                       |              College              |
                       | (Root Tenant: _id, name, code...) |
                       +-----------------------------------+
                                         |
         +-------------------------------+-------------------------------+
         | (1:N)                         | (1:N)                         | (1:N)
         v                               v                               v
+------------------+           +------------------+            +------------------+
|   Department     |           |     Course       |            |    Subject       |
| (_id, collegeId) |           | (_id, collegeId) |            | (_id, collegeId) |
+------------------+           +------------------+            +------------------+
         |                               |                               |
         +-------------------------------+-------------------------------+
                                         |
                                         v
                       +-----------------------------------+
                       |               User                |
                       |  (_id, collegeId, role, username) |
                       +-----------------------------------+
                                         |
         +-------------------------------+-------------------------------+
         | (1:1)                         | (1:1)                         | (1:1)
         v                               v                               v
+------------------+           +------------------+            +------------------+
|     Student      |           |     Teacher      |            |      Staff       |
| (_id, collegeId) |           | (_id, collegeId) |            | (_id, collegeId) |
+------------------+           +------------------+            +------------------+
         |                               |                               |
         +-------+---------------+-------+---------------+---------------+
                 |               |                       |
                 v               v                       v
         +---------------+---------------+       +---------------+
         |  Attendance   |  Assignment   |       |     Book      |
         | (_id,colgId)  | (_id,colgId)  |       | (_id,colgId)  |
         +---------------+---------------+       +---------------+
                 |               |                       |
                 v               v                       v
         +---------------+---------------+       +---------------+
         |    Result     |  Submission   |       | LibraryTrans  |
         | (_id,colgId)  | (_id,colgId)  |       | (_id,colgId)  |
         +---------------+---------------+       +---------------+
                 |
                 v
         +---------------+---------------+---------------+
         |  HallTicket   |     Fee       |  Application  |
         | (_id,colgId)  | (_id,colgId)  | (_id,colgId)  |
         +---------------+---------------+---------------+
```

---

### 2. Entity Relationship Mappings

1. **College ➔ User (1 : N):** Each college tenant owns multiple user accounts (`student`, `teacher`, `librarian`, `office`, `exam_department`, `admin`).
2. **User ➔ Student / Teacher / Staff (1 : 1):** Every user account is linked to exactly one role profile document.
3. **Student ➔ Attendance (1 : N):** A student accumulates daily attendance logs linked by `rollNo` and `collegeId`.
4. **Teacher ➔ Assignment / Note (1 : N):** Faculty members post study notes and publish assignments.
5. **Student ➔ AssignmentSubmission (1 : N):** Students submit completed assignments to specific assignment entities.
6. **Student ➔ Result / HallTicket (1 : 1 per Semester):** Exam Officers issue semester hall tickets and mark sheets per student.
7. **Student ➔ Fee (1 : 1 per Academic Year):** Student ledger tracks paid and outstanding fees with receipt transaction logs.
8. **Student ➔ Application (1 : N):** Online certificate applications follow a status workflow.
9. **Book ➔ LibraryTransaction (1 : N):** Library circulation tracks book borrowing, returns, due dates, and fine payments.
