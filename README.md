# Team Task Manager

Team Task Manager is a full-stack MERN project management app for small teams. It supports JWT authentication, project-scoped roles, team membership, task assignment, task filtering, status updates, overdue tracking, and dashboard summaries.

The interface uses a Google Material Design 3 inspired system with tonal surfaces, rounded controls, stateful navigation, accessible focus rings, and responsive dashboard layouts.

## Submission Links

- Live URL: add your Railway URL here after deployment
- GitHub repo: add your repository URL here after pushing the project

## Stack

- React + Vite frontend
- Node.js + Express REST API
- MongoDB + Mongoose
- JWT auth with hashed passwords
- Railway deployment config

## Features

- Sign up and log in with JWT authentication.
- Create projects with descriptions.
- Add team members by email and assign project roles.
- Create tasks with assignee, priority, status, due date, and description.
- Filter tasks by status, assignee, priority, and overdue state.
- Let admins manage members and all tasks.
- Let members update their assigned task status.
- View dashboard metrics, assigned tasks, overdue tasks, and project progress.

## Local Setup

Install dependencies:

```bash
npm run install:all
```

Create `server/.env`:

```env
MONGO_URI=mongodb://127.0.0.1:27017/team-task-manager
JWT_SECRET=replace-with-a-long-random-secret
PORT=5000
CLIENT_URL=http://localhost:5173
```

Run the app locally:

```bash
npm run dev
```

The API runs on `http://localhost:5000` and the client runs on `http://localhost:5173`.

For quick local demos, the API can start with an in-memory MongoDB instance when `MONGO_URI` is omitted outside production.

## Railway Deployment

This repository includes `railway.toml` for a single Railway service. Railway builds the React client, starts the Express server, and the server serves the built frontend in production.

Required Railway environment variables:

```env
MONGO_URI=<your MongoDB connection string>
JWT_SECRET=<a long random secret>
NODE_ENV=production
```

Optional environment variable when using a separate frontend domain:

```env
CLIENT_URL=https://your-client-domain.example
```

Deploy steps:

1. Push the project to GitHub.
2. Create a new Railway project from the GitHub repository.
3. Add a MongoDB database or provide a MongoDB Atlas connection string as `MONGO_URI`.
4. Add `JWT_SECRET` and `NODE_ENV=production`.
5. Deploy and copy the Railway public domain into the Live URL field above.

Health check endpoint:

```txt
/api/health
```

## Core Rules

- Project roles are scoped per project.
- Project owners are always admins.
- Tasks can only be assigned to members of their project.
- Members can view project data, create tasks, and update status on tasks assigned to them.
- Admins can manage project settings, members, and all project tasks.

## Demo Video Script

Use this 2 to 5 minute script for your project walkthrough.

**Opening, 15 seconds**

Hi, this is Team Task Manager, a full-stack MERN app for coordinating projects, team members, and task progress in one shared workspace. The app is deployed on Railway and uses a Material Design 3 inspired interface for a clean, responsive dashboard experience.

**Authentication, 25 seconds**

I will start by creating an account or logging in. Authentication is handled with JWT tokens, and passwords are hashed on the backend. After login, the user lands on the protected dashboard, so project data is only available to authenticated users.

**Dashboard, 40 seconds**

This dashboard summarizes the workspace. At the top, I can see total projects, assigned tasks, overdue work, and completed tasks. Below that, the app shows my assigned tasks and project progress, including completion percentages. There is also a dedicated overdue section so a team member can quickly see what needs attention.

**Projects, 45 seconds**

Now I will open the Projects page. Here I can create a new project with a name and description. Once created, it appears in the project list. Opening a project takes me into the project workspace, where tasks and members are managed together.

**Team Management, 45 seconds**

Inside a project, admins can add members by email and choose whether they should be a member or an admin. Project roles are scoped to each project, and the project owner remains an admin. Admins can update member roles or remove members when needed.

**Task Workflow, 60 seconds**

Next, I will create a task. A task includes a title, assignee, status, priority, due date, and description. The app only allows tasks to be assigned to people who belong to the project. After tasks are created, they appear in the task list with badges for status and key metadata. Users can filter tasks by status, assignee, priority, or overdue state. Admins can update and delete tasks, while members can update the status of tasks assigned to them.

**Backend and Deployment, 35 seconds**

On the backend, Express exposes REST API routes for authentication, projects, tasks, and dashboard summaries. MongoDB stores users, projects, members, and tasks through Mongoose models. For deployment, Railway builds the Vite client, starts the Express server, and the server serves the production frontend and API from the same live URL.

**Closing, 20 seconds**

That is Team Task Manager: a deployed full-stack project management app with authentication, role-based project access, team management, task assignment, filtering, and dashboard tracking.
