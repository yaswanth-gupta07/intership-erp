# Edu Manage Pro — Project Guide, Tech Stack & Important Concepts

> Full-stack **Academic ERP** for colleges: manage departments, courses, students, faculty, attendance, fees, exams, assignments, timetable, and more — with role-based portals.

---

## 1. What is this project?

**Edu Manage Pro** is an Enterprise Resource Planning (ERP) system for educational institutions.

It replaces paper / spreadsheet work with one connected system:

| Module | Purpose |
|--------|---------|
| Departments & Courses | Academic structure |
| Students & Faculty | People & login accounts |
| Subjects & Assignments | Teaching workload |
| Attendance | Daily marking by teachers |
| Exams & Results | Marks entry & publish |
| Fees | Fee structures & payments |
| Timetable | Class schedules |
| Notices / Notifications | Campus communication |
| Library / Hostel / Transport | Campus operations |
| Users & Audit | Admin control & logs |

### Role-based portals

| Role | Portal | Main job |
|------|--------|----------|
| **Super Admin** | `/super-admin` | Create admins, settings, departments, audit |
| **Admin** | `/admin` | Full campus data (students, fees, exams, timetable…) |
| **Faculty** | `/faculty` | Mark attendance, create assignments, enter marks |
| **Student** | `/student` | **View only** — own attendance, fees, grades, timetable |

**Correct ERP flow:**

```
Super Admin → Admin → Faculty → Student
(config)     (master data) (day-to-day ops) (self-service view)
```

---

## 2. Project structure (monorepo)

```
intern_erp/
├── client/          → React frontend (Vite)
├── server/          → Node.js + Express API
├── docs/            → Documentation & architecture image
├── package.json     → Root scripts
└── render.yaml      → Backend deploy config (optional)
```

| Folder | Responsibility |
|--------|----------------|
| `client/src/pages` | Screens per role (admin / faculty / student) |
| `client/src/components` | Reusable UI (tables, modals, layout) |
| `client/src/lib/api.js` | Axios HTTP client + JWT refresh |
| `server/src/routes` | URL endpoints (`/api/v1/...`) |
| `server/src/controllers` | Business logic |
| `server/src/models` | MongoDB schemas (Mongoose) |
| `server/src/middleware` | Auth, rate limit, security |

---

## 3. Full tech stack — what & why

### 3.1 Frontend

| Technology | What it is | Why we use it |
|------------|------------|---------------|
| **React 18** | UI library for building component-based interfaces | Fast, reusable screens for 4 portals |
| **Vite** | Modern frontend build tool / dev server | Very fast HMR vs older Webpack CRA |
| **React Router DOM** | Client-side routing | `/admin/students`, `/faculty/attendance`, etc. |
| **TanStack React Query** | Server-state library (fetch/cache/invalidate) | Auto refetch, loading states, cache after CRUD |
| **Axios** | HTTP client | Calls backend REST APIs with interceptors |
| **Socket.io Client** | Realtime WebSocket client | Live notices / notifications |
| **Tailwind CSS** | Utility-first CSS framework | Fast, consistent UI styling |
| **Lucide React** | Icon set | Sidebar & button icons |
| **Sonner** | Toast notifications | Success / error messages |
| **Chart.js / Recharts** | Charts | Dashboard graphs |
| **Framer Motion** | Animation library | Smooth UI motion |
| **Zustand** | Lightweight global state | Optional client state |
| **React Hook Form + Zod** | Forms + validation schemas | Safer form inputs |
| **date-fns** | Date helpers | Format / parse dates |
| **@dnd-kit** | Drag & drop | Sortable UI (where used) |

### 3.2 Backend

| Technology | What it is | Why we use it |
|------------|------------|---------------|
| **Node.js** | JavaScript runtime on server | Same language as frontend |
| **Express** | Web framework for APIs | Routes, middleware, REST |
| **MongoDB Atlas** | Cloud NoSQL database | Flexible documents for ERP entities |
| **Mongoose** | ODM for MongoDB | Schemas, validation, populate refs |
| **JWT (jsonwebtoken)** | Signed tokens for auth | Stateless login sessions |
| **bcryptjs** | Password hashing | Never store plain passwords |
| **Socket.io** | Realtime server | Push notices to connected clients |
| **Helmet** | Security HTTP headers | XSS / clickjacking protection |
| **CORS** | Cross-origin resource sharing | Allow Vite frontend → API |
| **express-rate-limit** | Request throttling | Block brute-force login |
| **express-mongo-sanitize** | Query sanitization | Block NoSQL injection |
| **xss-clean** | Input cleaning | Reduce XSS payloads |
| **cookie-parser** | Read cookies | Refresh token cookies |
| **morgan** | HTTP request logger | Debug API calls |
| **multer** | File upload middleware | Upload images / CSVs |
| **Cloudinary** | Cloud media storage | Store photos / files |
| **Nodemailer** | Email sending (SMTP) | Password reset / verify email |
| **ExcelJS / csv-parser** | Spreadsheet / CSV tools | Student import & export |
| **PDFKit** | PDF generation | Reports / receipts (where used) |
| **Razorpay / Stripe** | Payment gateways | Fee payment integration hooks |
| **dotenv** | Env config loader | Secrets outside code |
| **Nodemon** | Auto-restart on file change | Faster backend development |

### 3.3 Hosting / infra (typical)

| Piece | Example | Role |
|-------|---------|------|
| Frontend host | **Vercel** | Serves React build |
| Backend host | **Render** | Runs Express API |
| Database | **MongoDB Atlas** | Cloud DB cluster |
| Files | **Cloudinary** | Images / uploads |
| Email | **Gmail SMTP / other** | Transactional mail |

---

## 4. System architecture (simple)

```
┌──────────────┐  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐
│ Super Admin  │  │    Admin     │  │   Faculty    │  │   Student    │
└──────┬───────┘  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘
       │                 │                 │                 │
       └─────────────────┴────────┬────────┴─────────────────┘
                                  │
                         React + Vite SPA
                                  │
                         HTTPS / REST + JWT
                                  │
                         Express API (/api/v1)
                                  │
              ┌───────────────────┼───────────────────┐
              ▼                   ▼                   ▼
        MongoDB Atlas         Cloudinary            SMTP
        (all records)         (uploads)            (emails)
              ▲
              │
         Socket.io (realtime rooms: user:id, role:faculty…)
```

Architecture image: `docs/edu-manage-pro-architecture.png`

---

## 5. How authentication works (very important)

### Tokens

| Token | Lifetime (config) | Purpose |
|-------|-------------------|---------|
| **Access token** | `1h` (`JWT_ACCESS_EXPIRE`) | Sent as `Authorization: Bearer …` on each API call |
| **Refresh token** | `7d` (`JWT_REFRESH_EXPIRE`) | Used to get a new access token without re-login |

### Flow

1. User logs in with email + password (+ role page).
2. Server checks password with **bcrypt**.
3. Server returns **JWT access + refresh** tokens.
4. Client stores tokens and attaches access token to Axios requests.
5. If access expires → client calls `/auth/refresh` → new access token.
6. Logout clears tokens / cookies.

### Middleware

- **`protect`** → must be logged in (valid JWT).
- **`authorize('admin','faculty',…)`** → must have the right role.

**Important concept:** UI hiding buttons is not enough. The **API must reject** forbidden actions (e.g. student cannot POST attendance).

---

## 6. Important ERP concepts in this project

### 6.1 Role-Based Access Control (RBAC)

Different roles see different menus and can call different APIs.

- Student pages are **read-only**.
- Faculty marks attendance / grades.
- Admin manages master data.
- Super Admin manages platform users & settings.

### 6.2 Soft delete

Many records set `deletedAt` instead of hard delete — data can be restored / audited.

### 6.3 Population (Mongoose)

Example: Course stores `department` as ObjectId.  
`populate('department')` fills the full department object (`name`, `code`) for the UI.

### 6.4 CRUD pattern

Most modules follow:

- **C**reate → `POST /api/v1/...`
- **R**ead → `GET /api/v1/...`
- **U**pdate → `PATCH /api/v1/...`
- **D**elete → `DELETE /api/v1/...`

Shared helper: `crudController` + `crudRoutes`.

### 6.5 Academic hierarchy

```
Department
   └── Course (requires department)
         └── Subject (requires course)
               └── Attendance / Assignments / Exams
```

Students belong to department + course.  
Faculty marks attendance against **subject + date + students**.

### 6.6 Realtime (Socket.io)

When a notice is created, server can emit to rooms like `role:student`.  
Connected clients receive updates without refreshing.

### 6.7 Security basics used here

| Concept | How |
|---------|-----|
| Password hashing | bcrypt |
| Auth tokens | JWT |
| Rate limiting | login / API limiters |
| Helmet headers | secure HTTP defaults |
| Input sanitize | mongo-sanitize + xss-clean |
| CORS | only allowed frontend origins |
| Secrets | `.env` (never commit real secrets) |

### 6.8 REST API

- Base path: `/api/v1`
- Stateless requests with JWT
- JSON request/response: `{ success, message, data, meta }`

### 6.9 SPA (Single Page Application)

React app loads once; React Router changes pages without full browser reload.  
Vite proxies `/api` to backend in development.

---

## 7. Module → who does what

| Module | Super Admin | Admin | Faculty | Student |
|--------|:-----------:|:-----:|:-------:|:-------:|
| Users / Settings | ✅ | limited | ❌ | ❌ |
| Departments / Courses / Subjects | ✅/view | ✅ | view | view |
| Students / Faculty profiles | — | ✅ | view roster | ❌ |
| Attendance | — | correct | **mark** | **view own** |
| Assignments | — | oversight | **create** | **view** |
| Exams / Marks | — | create exams | **enter + publish** | **view published** |
| Fees | — | structures/payments | ❌ | **view own** |
| Timetable | — | **publish** | view | view |
| Notices | — | ✅ | ✅ | view |

---

## 8. Key API examples

| Action | Method | Endpoint | Who |
|--------|--------|----------|-----|
| Login | POST | `/api/v1/auth/login` | all |
| Me | GET | `/api/v1/auth/me` | logged in |
| List courses | GET | `/api/v1/courses` | logged in |
| Create course | POST | `/api/v1/courses` | admin |
| Mark attendance | POST | `/api/v1/attendance/mark` | faculty/admin |
| Create assignment | POST | `/api/v1/assignments` | faculty/admin |
| Enter marks | POST | `/api/v1/exams/marks` | faculty/admin |
| Publish results | POST | `/api/v1/exams/:examId/publish` | faculty/admin |
| Student profile | GET | `/api/v1/students/me` | student |

---

## 9. Environment variables (server `.env`)

| Variable | Meaning |
|----------|---------|
| `MONGO_URI` | MongoDB Atlas connection string |
| `JWT_ACCESS_SECRET` | Secret to sign access tokens |
| `JWT_REFRESH_SECRET` | Secret to sign refresh tokens |
| `JWT_ACCESS_EXPIRE` | Access lifetime (e.g. `1h`) |
| `JWT_REFRESH_EXPIRE` | Refresh lifetime (e.g. `7d`) |
| `CLIENT_URL` | Allowed frontend origins (CORS) |
| `CLOUDINARY_*` | File upload cloud config |
| `SMTP_*` | Email server config |
| `SUPER_ADMIN_EMAIL / PASSWORD` | Seeded super admin |

---

## 10. How to run locally

```bash
# Terminal 1 — API
cd server
npm install
npm run dev
# → http://localhost:5000

# Terminal 2 — UI
cd client
npm install
npm run dev
# → http://localhost:5173
```

Optional seed super admin:

```bash
cd server
npm run seed
```

---

## 11. Demo login pattern (typical)

| Role | Login path | Notes |
|------|------------|-------|
| Super Admin | `/super-admin/login` | From seeder / `.env` |
| Admin | `/admin/login` | Created in Users |
| Faculty | `/faculty/login` | Created in Faculty (creates User + Faculty profile) |
| Student | `/student/login` | Created in Students; **password = phone** by default |

> Prefer creating Faculty via **Admin → Faculty**, not only Users page — that creates both login User and Faculty profile.

---

## 12. Important concepts for viva / interview

1. **MERN stack** — MongoDB, Express, React, Node.js.
2. **JWT authentication** — access + refresh tokens.
3. **RBAC** — role checks on both UI and API.
4. **REST APIs** — resource-based endpoints.
5. **ODM (Mongoose)** — schema, validation, populate, indexes.
6. **Soft delete & audit logs** — enterprise data practices.
7. **Realtime with Socket.io** — event-driven updates.
8. **Separation of concerns** — routes → controllers → models.
9. **Monorepo** — client + server in one repo.
10. **Security** — hash passwords, sanitize inputs, rate limit, env secrets.
11. **SPA + Vite proxy** — frontend talks to backend during dev.
12. **ERP domain model** — department → course → subject → attendance/exams.

---

## 13. One-line summary

**Edu Manage Pro** is a **MERN academic ERP** with **JWT role portals**, where **admins manage master data**, **faculty run daily academics**, and **students only view their own records** — backed by **MongoDB Atlas**, optional **Cloudinary**, **SMTP**, and **Socket.io** realtime updates.

---

*Generated for internship / project documentation. Architecture image: `docs/edu-manage-pro-architecture.png`.*
