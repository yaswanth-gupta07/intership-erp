# Edu Manage Pro — Backend Pseudocode Explained

This README explains all **6 presentation pseudocode slides** for the backend logic.

**Image folder:** `docs/pseudocode/`

| # | Image file | Topic |
|---|------------|--------|
| 1 | `pseudocode-login-auth.png` | Login & JWT Authentication |
| 2 | `pseudocode-protect-authorize.png` | Protect & Authorize Middleware |
| 3 | `pseudocode-mark-attendance.png` | Faculty Mark Attendance |
| 4 | `pseudocode-create-course.png` | Admin Create Course |
| 5 | `pseudocode-assignment-faculty.png` | Faculty Create Assignment |
| 6 | `pseudocode-exam-marks.png` | Enter Marks & Publish Results |

---

## 1. Login & JWT Authentication

**Image:** `pseudocode-login-auth.png`  
**Real code:** `server/src/controllers/authController.js`, `server/src/utils/jwt.js`

### Pseudocode

```text
FUNCTION Login(email, password, role):
  user ← FindUserByEmail(email)
  IF user is null OR password mismatch THEN
    RETURN Error 401 "Invalid credentials"
  END IF
  IF user.role ≠ requested role THEN
    RETURN Error 403 "Wrong portal"
  END IF
  accessToken ← SignJWT(user.id, user.role, expires=1h)
  refreshToken ← SignJWT(user.id, type=refresh, expires=7d)
  SaveRefreshToken(user, refreshToken)
  RETURN { user, accessToken, refreshToken }
END FUNCTION
```

### What this means

1. User enters email + password on a role login page (`/admin/login`, `/faculty/login`, `/student/login`).
2. Backend finds the user in MongoDB and checks password using **bcrypt**.
3. If password is wrong → **401 Unauthorized**.
4. If role does not match the portal → **403 Forbidden** (student cannot use faculty login).
5. If OK → create two tokens:
   - **Access token** (valid **1 hour**) — used on every API call
   - **Refresh token** (valid **7 days**) — used to get a new access token later
6. Client stores tokens and sends `Authorization: Bearer <accessToken>` with requests.

### Why it matters

Login is the entry point of the ERP. Without JWT, the API would not know who is calling it.

---

## 2. Protect & Authorize Middleware

**Image:** `pseudocode-protect-authorize.png`  
**Real code:** `server/src/middleware/auth.js`

### Pseudocode

```text
FUNCTION Protect(request):
  token ← GetBearerToken(request)
  IF token missing THEN RETURN 401
  payload ← VerifyJWT(token)
  user ← FindActiveUser(payload.sub)
  IF user null THEN RETURN 401
  request.user ← user
  CONTINUE to next handler
END FUNCTION

FUNCTION Authorize(allowedRoles, request):
  IF request.user.role NOT IN allowedRoles THEN
    RETURN 403 "Insufficient permissions"
  END IF
  CONTINUE
END FUNCTION
```

### What this means

**Protect**
- Runs on almost every private API.
- Checks if JWT exists and is valid.
- Loads the user and attaches them to `req.user`.

**Authorize**
- Checks if that user’s role is allowed for this action.
- Example: `Authorize(["admin", "faculty"])` before marking attendance.
- Students calling that API get **403**.

### Why it matters

UI can hide buttons, but **real security is on the server**.  
Even if a student manually calls `POST /attendance/mark`, Authorize blocks it.

---

## 3. Faculty Mark Attendance

**Image:** `pseudocode-mark-attendance.png`  
**Real code:** `server/src/controllers/operationsController.js` (`markAttendance`), `server/src/routes/attendanceRoutes.js`

### Pseudocode

```text
FUNCTION MarkAttendance(records, facultyUser):
  // records = list of {student, subject, date, status}
  FOR EACH record IN records DO
    UpsertAttendance(
      key = (student, subject, date),
      values = record + markedBy = facultyUser.id
    )
  END FOR
  RETURN Success "Attendance marked"
END FUNCTION
```

### What this means

1. Faculty selects **subject + date**.
2. Marks each student as `present` / `absent` / `late` / `excused`.
3. Backend saves many rows in one request.
4. **Upsert** = if attendance for that student+subject+date already exists → update it; else → create new.
5. `markedBy` stores which faculty marked it.

### Role rules

| Role | Can do |
|------|--------|
| Faculty / Admin | Mark / update attendance |
| Student | Only **view own** attendance (no Add button) |

### Why it matters

This is the core daily ERP operation. Teachers own attendance; students only see results.

---

## 4. Admin Create Course

**Image:** `pseudocode-create-course.png`  
**Real code:** Course model in `server/src/models/catalog.js`, CRUD via `academicController` / `courseRoutes`

### Pseudocode

```text
FUNCTION CreateCourse(body, adminUser):
  IF body.name or body.code missing THEN
    RETURN 400
  END IF
  IF body.department missing THEN
    RETURN 400 "department is required"
  END IF
  department ← FindDepartment(body.department)
  IF department null THEN RETURN 404

  course ← InsertCourse({
    name, code, department, credits, description
  })
  AuditLog(adminUser, "Course.created", course.id)
  RETURN 201 course
END FUNCTION
```

### What this means

1. Admin must provide **name**, **code**, and **department**.
2. Course cannot exist without a department (academic hierarchy).
3. Course is saved in MongoDB.
4. **Audit log** records who created it (for accountability).

### Academic hierarchy

```text
Department
   └── Course
         └── Subject
               └── Attendance / Assignments / Exams
```

### Why it matters

Master data must be correct. If department is missing, MongoDB validation fails (`Path department is required`) — which we fixed in the UI by adding a Department dropdown.

---

## 5. Faculty Create Assignment

**Image:** `pseudocode-assignment-faculty.png`  
**Real code:** `server/src/routes/assignmentRoutes.js`

### Pseudocode

```text
FUNCTION CreateAssignment(body, user):
  IF user.role = "faculty" THEN
    faculty ← FindFacultyByUser(user.id)
    IF faculty is null THEN
      faculty ← AutoCreateFacultyProfile(user)
    END IF
    body.faculty ← faculty.id
  END IF

  IF title or subject or dueDate missing THEN
    RETURN 400
  END IF

  assignment ← InsertAssignment(body)
  RETURN 201 assignment
END FUNCTION
```

### What this means

1. Assignment needs `title`, `subject`, `dueDate`, and a linked **Faculty** profile.
2. When faculty creates an assignment, backend finds Faculty record by logged-in user.
3. If Faculty profile is missing (user created only from Users page), backend **auto-creates** one.
4. Then assignment is saved and students can view it.

### Role rules

| Role | Can do |
|------|--------|
| Faculty / Admin | Create / update assignments |
| Student | View assignments only |

### Why it matters

Assignments must be owned by a faculty member. Auto-linking avoids the error:  
`Faculty profile not found for this account`.

---

## 6. Enter Marks & Publish Results

**Image:** `pseudocode-exam-marks.png`  
**Real code:** `server/src/controllers/operationsController.js` (`enterMarks`, `publishResults`), `server/src/routes/examRoutes.js`

### Pseudocode

```text
FUNCTION EnterMarks(student, exam, marks):
  examDoc ← FindExam(exam)
  gradeInfo ← CalculateGrade(marks, examDoc.maxMarks)
  result ← UpsertResult(student, exam, marks, gradeInfo)
  RETURN result   // published = false by default
END FUNCTION

FUNCTION PublishResults(examId):
  UpdateMany Results WHERE exam = examId SET published = true
  Update Exam status = "published"
  RETURN "Results published"
END FUNCTION

Student ViewResults:
  SHOW only results WHERE student = me AND published = true
END
```

### What this means

**Step A — Enter marks (Faculty)**
1. Faculty selects an exam.
2. Enters marks for each student.
3. Backend calculates **grade / grade point** from marks and max marks.
4. Result is saved but **not visible to students yet** (`published = false`).

**Step B — Publish (Faculty/Admin)**
1. Faculty clicks Publish.
2. All results for that exam become `published = true`.
3. Students can now see their grades.

**Step C — Student view**
- Student API returns only **their own published** results.

### Why it matters

This matches real college flow: teachers enter marks privately first, then release results officially.

---

## Full backend flow (how the 6 connect)

```text
1. Login  →  get JWT
2. Protect/Authorize  →  every secured API checks token + role
3. Admin creates Course (under Department)
4. Admin/Faculty create Subjects under Course
5. Faculty marks Attendance for Subject + Date
6. Faculty creates Assignments for Subject
7. Admin creates Exam → Faculty enters Marks → Publish → Student views grades
```

---

## Presentation talking points (short)

1. **Login:** bcrypt password check + JWT access/refresh tokens.  
2. **Middleware:** Protect = “are you logged in?”, Authorize = “are you allowed?”.  
3. **Attendance:** faculty upserts many student records in one call.  
4. **Course:** department is mandatory; hierarchy drives the ERP.  
5. **Assignment:** faculty profile auto-linked to the creator.  
6. **Exams:** enter marks privately, publish for students.

---

## Related docs

- Full project guide: `docs/PROJECT_GUIDE.md`
- Architecture image: `docs/edu-manage-pro-architecture.png`
- Pseudocode images: `docs/pseudocode/*.png`
