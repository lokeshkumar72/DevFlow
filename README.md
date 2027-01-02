<div align="center">

# 🚀 DevFlow

### A Modern Full-Stack Task Management Application

Organize your workflow, manage deadlines, track progress, and improve productivity with DevFlow.

<p>
  <a href="https://devflow-o06l.netlify.app/">
    <img src="https://img.shields.io/badge/Live_Demo-Visit_DevFlow-2563EB?style=for-the-badge&logo=vercel&logoColor=white" alt="Live Demo" />
  </a>
  <a href="https://github.com/lokeshkumar72/DevFlow">
    <img src="https://img.shields.io/badge/GitHub-Repository-181717?style=for-the-badge&logo=github" alt="GitHub Repository" />
  </a>
</p>

<p>
  <img src="https://img.shields.io/badge/React-20232A?style=flat&logo=react&logoColor=61DAFB" />
  <img src="https://img.shields.io/badge/TypeScript-3178C6?style=flat&logo=typescript&logoColor=white" />
  <img src="https://img.shields.io/badge/Node.js-339933?style=flat&logo=nodedotjs&logoColor=white" />
  <img src="https://img.shields.io/badge/Express-000000?style=flat&logo=express&logoColor=white" />
  <img src="https://img.shields.io/badge/MongoDB-47A248?style=flat&logo=mongodb&logoColor=white" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=flat&logo=tailwindcss&logoColor=white" />
  <img src="https://img.shields.io/badge/Vite-646CFF?style=flat&logo=vite&logoColor=white" />
</p>

</div>

---

## 📌 Overview

**DevFlow** is a full-stack task management application developed using the MERN stack and TypeScript.

It provides an organized workspace where users can create and manage tasks, prioritize work, monitor deadlines, visualize progress, and maintain productivity.

The application combines task management, authentication, notifications, calendar functionality, and productivity analytics in a responsive interface.

## 🌐 Live Application

| Component | URL |
|---|---|
| Live Frontend | [DevFlow](https://devflow-o06l.netlify.app/) |
| Backend API | [DevFlow Backend](https://devflow-backend-868h.onrender.com) |
| Source Code | [GitHub Repository](https://github.com/lokeshkumar72/DevFlow) |

---

## ✨ Key Features

### 🔐 Authentication & Security
- User registration and login.
- JWT-based authentication.
- Access and refresh token management.
- Remember Me functionality.
- Forgot password and password reset.
- Password change functionality.
- Active session management and session revocation.

### 📋 Task Management
- Create, update, delete, and manage tasks.
- Organize tasks by priority and status.
- Set and manage task deadlines.
- Search and filter tasks.
- Identify overdue tasks.
- Kanban board for visual task management.
- Task comments and activity tracking.

### 📊 Productivity Dashboard
- Overview of task progress.
- Task completion analytics.
- Productivity statistics.
- Recent task activity.
- Visual charts for tracking progress.

### 📅 Calendar
- Calendar-based task organization.
- View tasks according to due dates.
- Track upcoming deadlines.

### 🔔 Notification System
- Notification center.
- Read and unread notifications.
- Mark individual or all notifications as read.
- Task due-date reminders.
- Configurable reminders for today and tomorrow.

### ⚙️ Settings
- Notification preferences.
- Dark-mode preference.
- Customizable task reminder settings.

---

## 📸 Application Screenshots

### Welcome Page

<p align="center">
  <img src="screenshots/welcome.png" alt="DevFlow Welcome Page" width="100%" />
</p>

### Authentication

<table>
  <tr>
    <td width="50%">
      <img src="screenshots/login.png" alt="DevFlow Login Page" width="100%" />
      <p align="center"><b>Login</b></p>
    </td>
    <td width="50%">
      <img src="screenshots/signup.png" alt="DevFlow Sign Up Page" width="100%" />
      <p align="center"><b>Sign Up</b></p>
    </td>
  </tr>
</table>

### Dashboard

<p align="center">
  <img src="screenshots/dashboard.png" alt="DevFlow Dashboard" width="100%" />
</p>

### Task Management

<p align="center">
  <img src="screenshots/tasks.png" alt="DevFlow My Tasks" width="100%" />
</p>

### Kanban Board

<p align="center">
  <img src="screenshots/kanban.png" alt="DevFlow Kanban Board" width="100%" />
</p>

### Calendar

<p align="center">
  <img src="screenshots/calendar.png" alt="DevFlow Calendar" width="100%" />
</p>

### Settings

<p align="center">
  <img src="screenshots/settings.png" alt="DevFlow Settings" width="100%" />
</p>

---

## 🛠️ Technology Stack

### Frontend
| Technology | Purpose |
|---|---|
| React | Component-based user interface |
| TypeScript | Type-safe development |
| Vite | Frontend build tool |
| Tailwind CSS | Styling and responsive design |
| React Router | Client-side routing |
| Lucide React | Icons |
| Recharts | Data visualization |
| Vitest | Frontend testing |
| React Testing Library | Component testing |

### Backend
| Technology | Purpose |
|---|---|
| Node.js | JavaScript runtime |
| Express.js | REST API development |
| MongoDB | Database |
| Mongoose | Database modeling |
| JWT | Authentication |
| Cookie Parser | Cookie management |
| Nodemailer | Password-reset emails |
| Supertest | API testing |
| Node.js Test Runner | Backend testing |

### Deployment & Tools
- Netlify — Frontend hosting.
- Render — Backend hosting.
- MongoDB Atlas — Cloud database.
- Git and GitHub — Version control.

---

## 📁 Project Structure

```text
DevFlow/
│
├── public/
│
├── screenshots/
│   ├── welcome.png
│   ├── login.png
│   ├── signup.png
│   ├── dashboard.png
│   ├── tasks.png
│   ├── kanban.png
│   ├── calendar.png
│   └── settings.png
│
├── src/
│   ├── components/
│   ├── context/
│   ├── hooks/
│   ├── pages/
│   ├── services/
│   ├── utils/
│   └── ...
│
├── server/
│   ├── config/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── tests/
│   ├── utils/
│   └── server.js
│
├── package.json
├── README.md
└── ...
```

---

## ⚙️ Installation & Setup

### Prerequisites

Make sure you have installed:

- Node.js
- npm
- MongoDB or MongoDB Atlas account
- Git

### 1. Clone the repository

```bash
git clone https://github.com/lokeshkumar72/DevFlow.git
cd DevFlow
```

### 2. Install frontend dependencies

```bash
npm install
```

### 3. Configure frontend environment variables

Create a `.env` file in the project root:

```env
VITE_API_URL=http://localhost:5000/api
```

### 4. Install backend dependencies

```bash
cd server
npm install
```

### 5. Configure backend environment variables

Create `server/.env` using `server/.env.example` as a reference.

Configure your MongoDB connection, authentication secrets, email settings, and frontend URL.

For local development:

```env
CLIENT_URL=http://localhost:5173
```

**Important:** Never commit `.env` files or expose database credentials, JWT secrets, or SMTP credentials.

### 6. Start the backend server

From the `server` directory:

```bash
npm run dev
```

Backend runs on:

```text
http://localhost:5000
```

### 7. Start the frontend

Open another terminal in the project root:

```bash
npm run dev
```

Frontend runs on:

```text
http://localhost:5173
```

---

## 🧪 Testing

### Frontend Tests

Run from the project root:

```bash
npm run test:run
```

### Backend Tests

Run from the `server` directory:

```bash
npm test
```

### Production Build

Run from the project root:

```bash
npm run build
```

---

## 🚀 Deployment

DevFlow is deployed using Netlify, Render, and MongoDB Atlas.

### Frontend Environment Variable

Configure this in Netlify:

```env
VITE_API_URL=https://devflow-backend-868h.onrender.com/api
```

### Backend Environment Variable

Configure this in Render:

```env
CLIENT_URL=https://devflow-o06l.netlify.app
```

Configure all remaining backend environment variables securely in the hosting dashboard.

---

## 🔒 Security Highlights

- Protected backend API routes.
- JWT-based authentication.
- HTTP-only refresh-token cookies.
- Hashed and time-limited password-reset tokens.
- Session management and revocation.
- Environment-based secrets and configuration.
- Configurable CORS origin.

---

## 👨‍💻 Author

<div align="center">

### Lokesh Kumar Singh

**Full Stack Developer**

<p>
  <a href="https://github.com/lokeshkumar72">
    <img src="https://img.shields.io/badge/GitHub-lokeshkumar72-181717?style=for-the-badge&logo=github" />
  </a>
  <a href="https://linkedin.com/in/lokesh-kumar-singh-/">
    <img src="https://img.shields.io/badge/LinkedIn-Lokesh_Kumar_Singh-0A66C2?style=for-the-badge&logo=linkedin" />
  </a>
</p>

</div>

---

<div align="center">

**If you find DevFlow useful, consider giving the repository a ⭐**

Made with ❤️ using React, TypeScript, Node.js and MongoDB.

</div>
