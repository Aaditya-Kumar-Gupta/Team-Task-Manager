# 🚀 Team Task Manager

> A modern full-stack MERN project management platform built for small teams to collaborate efficiently, manage projects, assign tasks, and track progress in real time.

<p align="center">
  <a href="https://team-task-manager-production-2e97.up.railway.app/" target="_blank">
    <img src="https://img.shields.io/badge/Live-Demo-4CAF50?style=for-the-badge&logo=vercel&logoColor=white" />
  </a>
  <a href="https://github.com/Aaditya-Kumar-Gupta/Team-Task-Manager" target="_blank">
    <img src="https://img.shields.io/badge/GitHub-Repository-181717?style=for-the-badge&logo=github" />
  </a>
</p>

---

# ✨ Overview

**Team Task Manager** is a full-stack MERN project management application designed for small teams.  
It includes secure JWT authentication, project-scoped permissions, task assignment workflows, filtering systems, overdue tracking, and insightful dashboard summaries.

The UI is inspired by **Google Material Design 3**, featuring:

- 🎨 Tonal surfaces
- 🔵 Rounded controls
- 🧭 Stateful navigation
- ♿ Accessible focus rings
- 📱 Responsive dashboard layouts

---

# 🔗 Submission Links

| Resource | Link |
|---|---|
| 🌐 Live Application | https://team-task-manager-production-2e97.up.railway.app/ |
| 📦 GitHub Repository | https://github.com/Aaditya-Kumar-Gupta/Team-Task-Manager.git |

---

# 🛠️ Tech Stack

## Frontend
- ⚛️ React + Vite

## Backend
- 🟢 Node.js
- 🚂 Express REST API

## Database
- 🍃 MongoDB + Mongoose

## Authentication
- 🔐 JWT Authentication
- 🔑 Hashed Passwords

## Deployment
- 🚄 Railway

---

# ✨ Features

## 🔐 Authentication
- Sign up and log in securely using JWT authentication.

## 📁 Project Management
- Create projects with detailed descriptions.
- Project roles are scoped per project.
- Project owners are always admins.

## 👥 Team Collaboration
- Add team members using email.
- Assign project-specific roles.

## ✅ Task Management
- Create tasks with:
  - Assignee
  - Priority
  - Status
  - Due Date
  - Description
- Tasks can only be assigned to members of their respective project.

## 🔍 Advanced Task Filtering
Filter tasks by:
- Status
- Assignee
- Priority
- Overdue State

## 🛡️ Role-Based Access
### Admins Can:
- Manage project settings
- Manage members
- Manage all project tasks

### Members Can:
- View project data
- Create tasks
- Update status of tasks assigned to them

## 📊 Dashboard & Tracking
- Dashboard metrics
- Assigned task summaries
- Overdue task tracking
- Project progress insights

---

# ⚙️ Local Setup

## 1️⃣ Install Dependencies

```bash
npm run install:all
```

---

## 2️⃣ Create Environment Variables

Create a file:

```bash
server/.env
```

Add the following:

```env
MONGO_URI=mongodb://127.0.0.1:27017/team-task-manager
JWT_SECRET=replace-with-a-long-random-secret
PORT=5000
CLIENT_URL=http://localhost:5173
```

---

## 3️⃣ Run the Application

```bash
npm run dev
```

---

# 🌐 Local Development URLs

| Service | URL |
|---|---|
| Frontend | http://localhost:5173 |
| Backend API | http://localhost:5000 |

---

# 🧪 Development Notes

For quick local demos, the API can automatically start with an **in-memory MongoDB instance** when:

- `MONGO_URI` is omitted
- Environment is not production

---

# 📜 Core Rules

- Project roles are scoped per project.
- Project owners are always admins.
- Tasks can only be assigned to project members.
- Members can:
  - View project data
  - Create tasks
  - Update status on assigned tasks
- Admins can:
  - Manage project settings
  - Manage members
  - Manage all project tasks

---

# 🚀 Deployment

The project is configured for deployment using **Railway**.

---

# 🤝 Contributing

Contributions, improvements, and suggestions are welcome.

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Open a pull request

---

# 📄 License

This project is licensed under the MIT License.

---

<p align="center">
  Built with ❤️ using the MERN Stack
</p>
