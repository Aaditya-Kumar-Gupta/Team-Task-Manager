# Team Task Manager Demo Script

Use this 2 to 5 minute script for your project walkthrough.

## Opening, 15 seconds

Hi, this is Team Task Manager, a full-stack MERN app for coordinating projects, team members, and task progress in one shared workspace. The app is deployed on Railway and uses a Material Design 3 inspired interface for a clean, responsive dashboard experience.

## Authentication, 25 seconds

I will start by creating an account or logging in. Authentication is handled with JWT tokens, and passwords are hashed on the backend. After login, the user lands on the protected dashboard, so project data is only available to authenticated users.

## Dashboard, 40 seconds

This dashboard summarizes the workspace. At the top, I can see total projects, assigned tasks, overdue work, and completed tasks. Below that, the app shows my assigned tasks and project progress, including completion percentages. There is also a dedicated overdue section so a team member can quickly see what needs attention.

## Projects, 45 seconds

Now I will open the Projects page. Here I can create a new project with a name and description. Once created, it appears in the project list. Opening a project takes me into the project workspace, where tasks and members are managed together.

## Team Management, 45 seconds

Inside a project, admins can add members by email and choose whether they should be a member or an admin. Project roles are scoped to each project, and the project owner remains an admin. Admins can update member roles or remove members when needed.

## Task Workflow, 60 seconds

Next, I will create a task. A task includes a title, assignee, status, priority, due date, and description. The app only allows tasks to be assigned to people who belong to the project. After tasks are created, they appear in the task list with badges for status and key metadata. Users can filter tasks by status, assignee, priority, or overdue state. Admins can update and delete tasks, while members can update the status of tasks assigned to them.

## Backend and Deployment, 35 seconds

On the backend, Express exposes REST API routes for authentication, projects, tasks, and dashboard summaries. MongoDB stores users, projects, members, and tasks through Mongoose models. For deployment, Railway builds the Vite client, starts the Express server, and the server serves the production frontend and API from the same live URL.

## Closing, 20 seconds

That is Team Task Manager: a deployed full-stack project management app with authentication, role-based project access, team management, task assignment, filtering, and dashboard tracking.
