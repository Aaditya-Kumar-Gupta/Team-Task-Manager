import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../api/client.js';
import { useAuth } from '../state/AuthContext.jsx';
import { StatusBadge } from '../ui/StatusBadge.jsx';

const emptyTask = {
  title: '',
  description: '',
  assignee: '',
  status: 'todo',
  priority: 'medium',
  dueDate: ''
};

export function ProjectDetailPage() {
  const { projectId } = useParams();
  const { user } = useAuth();
  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [taskForm, setTaskForm] = useState(emptyTask);
  const [memberForm, setMemberForm] = useState({ email: '', role: 'member' });
  const [filters, setFilters] = useState({ status: 'all', assignee: 'all', priority: 'all', overdue: false });
  const [error, setError] = useState('');

  const currentMembership = project?.members.find((member) => member.user._id === user._id);
  const isAdmin = currentMembership?.role === 'admin';

  async function loadProject() {
    const [projectData, taskData] = await Promise.all([api(`/projects/${projectId}`), api(`/projects/${projectId}/tasks`)]);
    setProject(projectData.project);
    setTasks(taskData.tasks);
    setTaskForm((current) => ({ ...current, assignee: projectData.project.members[0]?.user._id || '' }));
  }

  useEffect(() => {
    loadProject().catch((requestError) => setError(requestError.message));
  }, [projectId]);

  const filteredTasks = useMemo(() => {
    const now = new Date();
    return tasks.filter((task) => {
      if (filters.status !== 'all' && task.status !== filters.status) return false;
      if (filters.assignee !== 'all' && task.assignee._id !== filters.assignee) return false;
      if (filters.priority !== 'all' && task.priority !== filters.priority) return false;
      if (filters.overdue && (task.status === 'done' || new Date(task.dueDate) >= now)) return false;
      return true;
    });
  }, [tasks, filters]);

  async function createTask(event) {
    event.preventDefault();
    setError('');

    try {
      const data = await api(`/projects/${projectId}/tasks`, { method: 'POST', body: taskForm });
      setTasks((current) => [data.task, ...current]);
      setTaskForm({ ...emptyTask, assignee: taskForm.assignee });
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  async function updateStatus(task, status) {
    try {
      const data = await api(`/tasks/${task._id}`, { method: 'PATCH', body: { status } });
      setTasks((current) => current.map((item) => (item._id === task._id ? data.task : item)));
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  async function deleteTask(taskId) {
    try {
      await api(`/tasks/${taskId}`, { method: 'DELETE' });
      setTasks((current) => current.filter((task) => task._id !== taskId));
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  async function addMember(event) {
    event.preventDefault();
    setError('');

    try {
      const data = await api(`/projects/${projectId}/members`, { method: 'POST', body: memberForm });
      setProject(data.project);
      setMemberForm({ email: '', role: 'member' });
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  async function updateMemberRole(member, role) {
    try {
      const data = await api(`/projects/${projectId}/members/${member.user._id}`, { method: 'PATCH', body: { role } });
      setProject(data.project);
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  async function removeMember(member) {
    try {
      const data = await api(`/projects/${projectId}/members/${member.user._id}`, { method: 'DELETE' });
      setProject(data.project);
      setTasks((current) => current.filter((task) => task.assignee._id !== member.user._id));
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  if (error && !project) return <div className="error">{error}</div>;
  if (!project) return <div className="panel">Loading project...</div>;

  return (
    <div className="page-stack">
      <header className="page-header">
        <div>
          <Link className="back-link" to="/projects">
            Projects
          </Link>
          <h2>{project.name}</h2>
          <p>{project.description || 'No description yet.'}</p>
        </div>
      </header>

      {error && <div className="error">{error}</div>}

      <section className="content-grid">
        <form className="panel form" onSubmit={createTask}>
          <h3>Create task</h3>
          <label>
            Title
            <input value={taskForm.title} onChange={(event) => setTaskForm({ ...taskForm, title: event.target.value })} minLength={2} required />
          </label>
          <label>
            Assignee
            <select value={taskForm.assignee} onChange={(event) => setTaskForm({ ...taskForm, assignee: event.target.value })} required>
              {project.members.map((member) => (
                <option value={member.user._id} key={member.user._id}>
                  {member.user.name}
                </option>
              ))}
            </select>
          </label>
          <div className="form-row">
            <label>
              Status
              <select value={taskForm.status} onChange={(event) => setTaskForm({ ...taskForm, status: event.target.value })}>
                <option value="todo">To do</option>
                <option value="in_progress">In progress</option>
                <option value="done">Done</option>
              </select>
            </label>
            <label>
              Priority
              <select value={taskForm.priority} onChange={(event) => setTaskForm({ ...taskForm, priority: event.target.value })}>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </label>
          </div>
          <label>
            Due date
            <input type="date" value={taskForm.dueDate} onChange={(event) => setTaskForm({ ...taskForm, dueDate: event.target.value })} required />
          </label>
          <label>
            Description
            <textarea value={taskForm.description} onChange={(event) => setTaskForm({ ...taskForm, description: event.target.value })} rows={3} />
          </label>
          <button type="submit">Create task</button>
        </form>

        <div className="panel">
          <div className="section-heading">
            <h3>Team</h3>
          </div>
          {isAdmin && (
            <form className="inline-form" onSubmit={addMember}>
              <input type="email" placeholder="member@example.com" value={memberForm.email} onChange={(event) => setMemberForm({ ...memberForm, email: event.target.value })} required />
              <select value={memberForm.role} onChange={(event) => setMemberForm({ ...memberForm, role: event.target.value })}>
                <option value="member">Member</option>
                <option value="admin">Admin</option>
              </select>
              <button type="submit">Add</button>
            </form>
          )}
          <div className="member-list">
            {project.members.map((member) => (
              <div className="member-row" key={member.user._id}>
                <div>
                  <strong>{member.user.name}</strong>
                  <span>{member.user.email}</span>
                </div>
                {isAdmin && member.user._id !== project.owner._id ? (
                  <div className="row-actions">
                    <select value={member.role} onChange={(event) => updateMemberRole(member, event.target.value)}>
                      <option value="member">Member</option>
                      <option value="admin">Admin</option>
                    </select>
                    <button className="danger-button" type="button" onClick={() => removeMember(member)}>
                      Remove
                    </button>
                  </div>
                ) : (
                  <span className="badge">{member.role}</span>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="panel">
        <div className="section-heading">
          <h3>Tasks</h3>
        </div>
        <div className="filters">
          <select value={filters.status} onChange={(event) => setFilters({ ...filters, status: event.target.value })}>
            <option value="all">All statuses</option>
            <option value="todo">To do</option>
            <option value="in_progress">In progress</option>
            <option value="done">Done</option>
          </select>
          <select value={filters.assignee} onChange={(event) => setFilters({ ...filters, assignee: event.target.value })}>
            <option value="all">All assignees</option>
            {project.members.map((member) => (
              <option value={member.user._id} key={member.user._id}>
                {member.user.name}
              </option>
            ))}
          </select>
          <select value={filters.priority} onChange={(event) => setFilters({ ...filters, priority: event.target.value })}>
            <option value="all">All priorities</option>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>
          <label className="check-label">
            <input type="checkbox" checked={filters.overdue} onChange={(event) => setFilters({ ...filters, overdue: event.target.checked })} />
            Overdue
          </label>
        </div>
        <div className="task-list">
          {filteredTasks.map((task) => {
            const canUpdateStatus = isAdmin || task.assignee._id === user._id;
            return (
              <div className="task-row large" key={task._id}>
                <div>
                  <strong>{task.title}</strong>
                  <span>{task.assignee.name} - {task.priority} priority - due {new Date(task.dueDate).toLocaleDateString()}</span>
                  {task.description && <p>{task.description}</p>}
                </div>
                <StatusBadge status={task.status} />
                {canUpdateStatus && (
                  <select value={task.status} onChange={(event) => updateStatus(task, event.target.value)}>
                    <option value="todo">To do</option>
                    <option value="in_progress">In progress</option>
                    <option value="done">Done</option>
                  </select>
                )}
                {isAdmin && (
                  <button className="danger-button" type="button" onClick={() => deleteTask(task._id)}>
                    Delete
                  </button>
                )}
              </div>
            );
          })}
          {!filteredTasks.length && <p className="empty">No tasks match these filters.</p>}
        </div>
      </section>
    </div>
  );
}
