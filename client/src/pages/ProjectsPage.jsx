import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client.js';

export function ProjectsPage() {
  const [projects, setProjects] = useState([]);
  const [form, setForm] = useState({ name: '', description: '' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function loadProjects() {
    const data = await api('/projects');
    setProjects(data.projects);
  }

  useEffect(() => {
    loadProjects().catch((requestError) => setError(requestError.message));
  }, []);

  async function createProject(event) {
    event.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const data = await api('/projects', { method: 'POST', body: form });
      setProjects((current) => [data.project, ...current]);
      setForm({ name: '', description: '' });
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="page-stack">
      <header className="page-header">
        <div>
          <p className="eyebrow">Workspace</p>
          <h2>Projects</h2>
        </div>
      </header>

      <section className="content-grid">
        <form className="panel form" onSubmit={createProject}>
          <h3>Create project</h3>
          <label>
            Name
            <input value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} minLength={2} required />
          </label>
          <label>
            Description
            <textarea value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} rows={4} />
          </label>
          {error && <div className="error">{error}</div>}
          <button type="submit" disabled={submitting}>
            {submitting ? 'Creating...' : 'Create project'}
          </button>
        </form>

        <div className="panel">
          <div className="section-heading">
            <h3>All projects</h3>
          </div>
          <div className="project-list">
            {projects.map((project) => (
              <Link className="project-card" to={`/projects/${project._id}`} key={project._id}>
                <div>
                  <strong>{project.name}</strong>
                  <span>{project.members.length} members</span>
                </div>
                <p>{project.description || 'No description yet.'}</p>
              </Link>
            ))}
            {!projects.length && <p className="empty">No projects yet.</p>}
          </div>
        </div>
      </section>
    </div>
  );
}
