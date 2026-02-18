# Project Management Application

A full-stack **Project Management Web Application** with team and individual tracking, JWT authentication, role-based access (Admin, Project Manager, Team Member), dashboard with charts, projects, Kanban tasks, teams, performance tracking, notifications, and PDF reports.

## Features

### 1. Authentication & Roles
- **Login / Signup** with JWT
- **Roles:** Admin, Project Manager, Team Member

### 2. Dashboard
- **Overview cards:** Total Projects, Active Projects, Completed Projects, Overdue Tasks
- **Charts:** Project Progress (%), Team Performance (by team), Individual Productivity (last 6 months)

### 3. Project Management
- Create / Edit / Delete projects
- Fields: Name, Description, Start/End Date, Priority, Status, Team
- **Progress** auto-calculated from completed tasks

### 4. Task Management
- Tasks inside projects; assign to team members
- Fields: Title, Description, Assigned To, Deadline, Status, Time Estimation
- **Kanban board:** To Do / In Progress / Done with **drag & drop** (React Beautiful DnD)

### 5. Team Management
- Create teams, add members
- View **team-wise performance:** tasks completed, pending, on-time completion rate

### 6. Individual Performance
- Tasks assigned, completed, completion %, efficiency score, overdue tasks
- **Monthly performance** chart (last 6 months)

### 7. Notifications
- Deadline reminders, task assignment, status change alerts (stored in DB; UI in header)

### 8. Reports & Analytics
- **Downloadable PDF reports:** Project progress, Team productivity, Individual performance (client-side jsPDF)

### 9. UI/UX
- **Dark & Light mode** (Tailwind `class` theme)
- **Responsive** layout with sidebar navigation
- Smooth transitions

## Tech Stack

- **Frontend:** React 18, Vite, Tailwind CSS, React Router, Recharts, React Beautiful DnD, jsPDF
- **Backend:** Node.js, Express
- **Database:** MongoDB (Mongoose)
- **Auth:** JWT (jsonwebtoken, bcryptjs)

## Setup

### 1. MongoDB
Ensure MongoDB is running locally (e.g. `mongod`) or set `MONGODB_URI` in `.env`.

### 2. Backend

```bash
cd server
cp .env.example .env   # optional: set MONGODB_URI, JWT_SECRET
npm install
npm run seed          # optional: creates admin@example.com / admin123
npm run dev
```

API: **http://localhost:3001**

### 3. Frontend

```bash
cd client
npm install
npm run dev
```

App: **http://localhost:5173** (proxies `/api` to backend)

## Scripts

| Location   | Command         | Description           |
|-----------|-----------------|------------------------|
| `server/` | `npm start`     | Start API              |
| `server/` | `npm run dev`    | API with watch         |
| `server/` | `npm run seed`   | Create default admin   |
| `client/` | `npm run dev`    | Dev server             |
| `client/` | `npm run build`  | Production build       |
| `client/` | `npm run preview`| Preview production    |

## Project Structure

```
Proweb/
├── server/
│   ├── config/db.js
│   ├── middleware/auth.js
│   ├── models/ (User, Project, Task, Team, Notification)
│   ├── routes/ (auth, projects, tasks, teams, notifications, users, dashboard, reports)
│   ├── server.js
│   ├── seed.js
│   └── package.json
├── client/
│   ├── src/
│   │   ├── context/ (AuthContext, ThemeContext)
│   │   ├── components/ (Layout, ProtectedRoute)
│   │   ├── pages/ (Login, Signup, Dashboard, Projects, Tasks, Teams, Performance, Reports, Calendar)
│   │   ├── api.js
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── package.json
└── README.md
```

## API Overview

- `POST /api/auth/signup` – Register
- `POST /api/auth/login` – Login (returns `user`, `token`)
- `GET /api/auth/me` – Current user (Bearer token)
- `GET/POST/PATCH/DELETE /api/projects`
- `GET/POST/PATCH/DELETE /api/tasks`
- `GET/POST/PATCH/DELETE /api/teams`
- `GET /api/teams/:id/performance`
- `GET /api/notifications`, `PATCH /api/notifications/:id/read`
- `GET /api/users`, `GET /api/users/me/performance`, `GET /api/users/:id/performance`
- `GET /api/dashboard/stats`, `GET /api/dashboard/charts/*`
- `GET /api/reports/project/:id`, `GET /api/reports/team/:id`, `GET /api/reports/individual/me`

All except auth require `Authorization: Bearer <token>`.
