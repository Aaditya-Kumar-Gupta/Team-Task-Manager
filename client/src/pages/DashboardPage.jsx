import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client.js';
import { StatusBadge } from '../ui/StatusBadge.jsx';

export function DashboardPage() {
  const [dashboard, setDashboard] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api('/dashboard')
      .then(setDashboard)
      .catch((requestError) => setError(requestError.message));
  }, []);

  if (error) return <div className="error">{error}</div>;
  if (!dashboard) return <div className="panel">Loading dashboard...</div>;

  return (
    <div className="page-stack">
      <header className="page-header">
        <div>
          <p className="eyebrow">Overview</p>
          <h2>Dashboard</h2>
        </div>
        <Link className="button-link" to="/projects">
          New project
        </Link>
      </header>

      <section className="metric-grid">
        <Metric label="Projects" value={dashboard.totals.projects} />
        <Metric label="Assigned tasks" value={dashboard.totals.assignedTasks} />
        <Metric label="Overdue" value={dashboard.totals.overdueTasks} tone="danger" />
        <Metric label="Done" value={dashboard.statusCounts.done} />
      </section>

      <section className="content-grid">
        <div className="panel">
          <div className="section-heading">
            <h3>My tasks</h3>
          </div>
          <TaskList tasks={dashboard.assignedTasks} />
        </div>

        <div className="panel">
          <div className="section-heading">
            <h3>Project progress</h3>
          </div>
          <div className="progress-list">
            {dashboard.projectSummaries.map((project) => (
              <Link className="progress-row" to={`/projects/${project._id}`} key={project._id}>
                <div>
                  <strong>{project.name}</strong>
                  <span>{project.totalTasks} tasks</span>
                </div>
                <div className="progress-track" aria-label={`${project.progress}% complete`}>
                  <span style={{ width: `${project.progress}%` }} />
                </div>
                <b>{project.progress}%</b>
              </Link>
            ))}
            {!dashboard.projectSummaries.length && <p className="empty">Create a project to start tracking progress.</p>}
          </div>
        </div>
      </section>

      <section className="panel">
        <div className="section-heading">
          <h3>Overdue tasks</h3>
        </div>
        <TaskList tasks={dashboard.overdueTasks} />
      </section>
    </div>
  );
}

function Metric({ label, value, tone }) {
  return (
    <article className={`metric ${tone || ''}`}>
      <span>{label}</span>
      <strong>{value}</strong>
    </article>
  );
}

function TaskList({ tasks }) {
  if (!tasks.length) {
    return <p className="empty">No tasks here yet.</p>;
  }

  return (
    <div className="task-list">
      {tasks.map((task) => (
        <div className="task-row" key={task._id}>
          <div>
            <strong>{task.title}</strong>
            <span>{task.project?.name || task.assignee?.name}</span>
          </div>
          <StatusBadge status={task.status} />
          <time>{new Date(task.dueDate).toLocaleDateString()}</time>
        </div>
      ))}
    </div>
  );
}
