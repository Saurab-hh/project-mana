import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getProjects, createProject, updateProject, deleteProject } from '../api';
import { getTeams } from '../api';

const PRIORITIES = ['low', 'medium', 'high'];
const STATUSES = [
  { value: 'not_started', label: 'Not Started' },
  { value: 'in_progress', label: 'In Progress' },
  { value: 'completed', label: 'Completed' },
];

export default function Projects() {
  const [projects, setProjects] = useState([]);
  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState({ open: false, project: null });
  const [form, setForm] = useState({
    name: '',
    description: '',
    startDate: '',
    endDate: '',
    priority: 'medium',
    status: 'not_started',
    team: '',
  });

  const load = () => {
    getProjects().then(setProjects).catch(console.error);
  };

  useEffect(() => {
    Promise.all([getProjects(), getTeams().catch(() => [])])
      .then(([p, t]) => {
        setProjects(p);
        setTeams(t);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const openCreate = () => {
    setForm({
      name: '',
      description: '',
      startDate: new Date().toISOString().slice(0, 10),
      endDate: '',
      priority: 'medium',
      status: 'not_started',
      team: '',
    });
    setModal({ open: true, project: null });
  };

  const openEdit = (project) => {
    setForm({
      name: project.name,
      description: project.description || '',
      startDate: project.startDate ? new Date(project.startDate).toISOString().slice(0, 10) : '',
      endDate: project.endDate ? new Date(project.endDate).toISOString().slice(0, 10) : '',
      priority: project.priority || 'medium',
      status: project.status || 'not_started',
      team: project.team?._id || project.team || '',
    });
    setModal({ open: true, project });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const payload = {
      ...form,
      team: form.team || undefined,
      startDate: form.startDate || undefined,
      endDate: form.endDate || undefined,
    };
    if (modal.project) {
      updateProject(modal.project._id, payload)
        .then((updated) => {
          setProjects((prev) => prev.map((p) => (p._id === updated._id ? updated : p)));
          setModal({ open: false, project: null });
        })
        .catch(alert);
    } else {
      createProject(payload)
        .then((created) => {
          setProjects((prev) => [created, ...prev]);
          setModal({ open: false, project: null });
        })
        .catch(alert);
    }
  };

  const handleDelete = (id) => {
    if (!confirm('Delete this project and all its tasks?')) return;
    deleteProject(id)
      .then(() => setProjects((prev) => prev.filter((p) => p._id !== id)))
      .catch(alert);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[40vh]">
        <div className="animate-pulse text-slate-500">Loading...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display font-bold text-3xl text-slate-900 dark:text-white">
            Projects
          </h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">
            Create and manage projects
          </p>
        </div>
        <button
          onClick={openCreate}
          className="px-4 py-2.5 bg-indigo-500 hover:bg-indigo-600 text-white font-medium rounded-lg transition-colors"
        >
          + New Project
        </button>
      </div>

      <div className="grid gap-4">
        {projects.length === 0 ? (
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 p-12 text-center text-slate-500">
            No projects yet. Create one to get started.
          </div>
        ) : (
          projects.map((project) => (
            <div
              key={project._id}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 p-5 flex items-center justify-between hover:shadow-lg transition-shadow"
            >
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-3">
                  <Link
                    to={`/tasks?project=${project._id}`}
                    className="font-display font-semibold text-lg text-slate-900 dark:text-white hover:text-indigo-500 truncate"
                  >
                    {project.name}
                  </Link>
                  <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 capitalize">
                    {project.status?.replace('_', ' ')}
                  </span>
                  <span className="text-sm text-slate-500">
                    {project.progress ?? 0}%
                  </span>
                </div>
                {project.description && (
                  <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 truncate">
                    {project.description}
                  </p>
                )}
                <p className="text-xs text-slate-400 mt-1">
                  {project.priority} · {project.team?.name || 'No team'}
                </p>
              </div>
              <div className="flex items-center gap-2 ml-4">
                <Link
                  to={`/tasks?project=${project._id}`}
                  className="px-3 py-1.5 text-sm bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 rounded-lg"
                >
                  Tasks
                </Link>
                <button
                  onClick={() => openEdit(project)}
                  className="px-3 py-1.5 text-sm bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 rounded-lg"
                >
                  Edit
                </button>
                <button
                  onClick={() => handleDelete(project._id)}
                  className="px-3 py-1.5 text-sm text-red-500 hover:bg-red-500/10 rounded-lg"
                >
                  Delete
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {modal.open && (
        <>
          <div className="fixed inset-0 bg-black/50 z-40" onClick={() => setModal({ open: false, project: null })} />
          <div className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl z-50 p-6">
            <h2 className="font-display font-semibold text-xl text-slate-900 dark:text-white mb-4">
              {modal.project ? 'Edit Project' : 'New Project'}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Name</label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                  className="w-full px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Description</label>
                <textarea
                  value={form.description}
                  onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                  rows={2}
                  className="w-full px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Start Date</label>
                  <input
                    type="date"
                    value={form.startDate}
                    onChange={(e) => setForm((f) => ({ ...f, startDate: e.target.value }))}
                    className="w-full px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">End Date</label>
                  <input
                    type="date"
                    value={form.endDate}
                    onChange={(e) => setForm((f) => ({ ...f, endDate: e.target.value }))}
                    className="w-full px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Priority</label>
                  <select
                    value={form.priority}
                    onChange={(e) => setForm((f) => ({ ...f, priority: e.target.value }))}
                    className="w-full px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                  >
                    {PRIORITIES.map((p) => (
                      <option key={p} value={p}>{p}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Status</label>
                  <select
                    value={form.status}
                    onChange={(e) => setForm((f) => ({ ...f, status: e.target.value }))}
                    className="w-full px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                  >
                    {STATUSES.map((s) => (
                      <option key={s.value} value={s.value}>{s.label}</option>
                    ))}
                  </select>
                </div>
              </div>
              {teams.length > 0 && (
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Team</label>
                  <select
                    value={form.team}
                    onChange={(e) => setForm((f) => ({ ...f, team: e.target.value }))}
                    className="w-full px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                  >
                    <option value="">None</option>
                    {teams.map((t) => (
                      <option key={t._id} value={t._id}>{t.name}</option>
                    ))}
                  </select>
                </div>
              )}
              <div className="flex gap-3 pt-2">
                <button
                  type="submit"
                  className="px-4 py-2 bg-indigo-500 hover:bg-indigo-600 text-white font-medium rounded-lg"
                >
                  {modal.project ? 'Save' : 'Create'}
                </button>
                <button
                  type="button"
                  onClick={() => setModal({ open: false, project: null })}
                  className="px-4 py-2 bg-slate-200 dark:bg-slate-700 text-slate-800 dark:text-white font-medium rounded-lg"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </>
      )}
    </div>
  );
}
