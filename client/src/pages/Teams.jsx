import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getTeams, createTeam, updateTeam, deleteTeam, getTeamPerformance, getUsers } from '../api';

export default function Teams() {
  const [teams, setTeams] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState({ open: false, team: null });
  const [perfTeam, setPerfTeam] = useState(null);
  const [form, setForm] = useState({ name: '', description: '', members: [] });

  useEffect(() => {
    Promise.all([getTeams(), getUsers().catch(() => [])])
      .then(([t, u]) => {
        setTeams(t);
        setUsers(u);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const openCreate = () => {
    setForm({ name: '', description: '', members: [] });
    setModal({ open: true, team: null });
  };

  const openEdit = (team) => {
    setForm({
      name: team.name,
      description: team.description || '',
      members: (team.members || []).map((m) => m._id),
    });
    setModal({ open: true, team });
  };

  const toggleMember = (userId) => {
    setForm((f) => ({
      ...f,
      members: f.members.includes(userId)
        ? f.members.filter((id) => id !== userId)
        : [...f.members, userId],
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (modal.team) {
      updateTeam(modal.team._id, form)
        .then((updated) => {
          setTeams((prev) => prev.map((t) => (t._id === updated._id ? updated : t)));
          setModal({ open: false, team: null });
        })
        .catch(alert);
    } else {
      createTeam(form)
        .then((created) => {
          setTeams((prev) => [created, ...prev]);
          setModal({ open: false, team: null });
        })
        .catch(alert);
    }
  };

  const handleDelete = (id) => {
    if (!confirm('Delete this team?')) return;
    deleteTeam(id).then(() => setTeams((prev) => prev.filter((t) => t._id !== id))).catch(alert);
  };

  const openPerf = (team) => {
    getTeamPerformance(team._id)
      .then((data) => setPerfTeam(data))
      .catch(() => setPerfTeam(null));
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
            Teams
          </h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">
            Create teams and track performance
          </p>
        </div>
        <button
          onClick={openCreate}
          className="px-4 py-2.5 bg-indigo-500 hover:bg-indigo-600 text-white font-medium rounded-lg"
        >
          + New Team
        </button>
      </div>

      <div className="grid gap-4">
        {teams.length === 0 ? (
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 p-12 text-center text-slate-500">
            No teams yet.
          </div>
        ) : (
          teams.map((team) => (
            <div
              key={team._id}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 p-5 flex items-center justify-between flex-wrap gap-4"
            >
              <div>
                <h2 className="font-display font-semibold text-lg text-slate-900 dark:text-white">
                  {team.name}
                </h2>
                {team.description && (
                  <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                    {team.description}
                  </p>
                )}
                <p className="text-xs text-slate-400 mt-1">
                  {team.members?.length ?? 0} members
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => openPerf(team)}
                  className="px-3 py-1.5 text-sm bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 rounded-lg"
                >
                  Performance
                </button>
                <button
                  onClick={() => openEdit(team)}
                  className="px-3 py-1.5 text-sm bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 rounded-lg"
                >
                  Edit
                </button>
                <button
                  onClick={() => handleDelete(team._id)}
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
          <div className="fixed inset-0 bg-black/50 z-40" onClick={() => setModal({ open: false, team: null })} />
          <div className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl z-50 p-6 max-h-[90vh] overflow-y-auto">
            <h2 className="font-display font-semibold text-xl text-slate-900 dark:text-white mb-4">
              {modal.team ? 'Edit Team' : 'New Team'}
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
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Members</label>
                <div className="space-y-2 max-h-40 overflow-y-auto">
                  {users.map((u) => (
                    <label key={u._id} className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={form.members.includes(u._id)}
                        onChange={() => toggleMember(u._id)}
                        className="rounded border-slate-400"
                      />
                      <span className="text-slate-800 dark:text-white">{u.name}</span>
                      <span className="text-slate-500 text-xs">{u.role}</span>
                    </label>
                  ))}
                </div>
              </div>
              <div className="flex gap-3 pt-2">
                <button type="submit" className="px-4 py-2 bg-indigo-500 hover:bg-indigo-600 text-white font-medium rounded-lg">
                  {modal.team ? 'Save' : 'Create'}
                </button>
                <button
                  type="button"
                  onClick={() => setModal({ open: false, team: null })}
                  className="px-4 py-2 bg-slate-200 dark:bg-slate-700 text-slate-800 dark:text-white font-medium rounded-lg"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </>
      )}

      {perfTeam && (
        <>
          <div className="fixed inset-0 bg-black/50 z-40" onClick={() => setPerfTeam(null)} />
          <div className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl z-50 p-6 max-h-[90vh] overflow-y-auto">
            <h2 className="font-display font-semibold text-lg text-slate-900 dark:text-white mb-4">
              Team: {perfTeam.team?.name}
            </h2>
            <ul className="space-y-3">
              {perfTeam.team?.members?.map((m) => (
                <li
                  key={m._id}
                  className="p-3 rounded-lg border border-slate-200 dark:border-slate-700"
                >
                  <p className="font-medium text-slate-900 dark:text-white">{m.name}</p>
                  <p className="text-sm text-slate-500">
                    Tasks: {m.performance?.completed ?? 0} / {m.performance?.total ?? 0} completed · On-time:{' '}
                    {m.performance?.onTimeCompletionRate ?? 0}%
                  </p>
                </li>
              ))}
            </ul>
            <button
              onClick={() => setPerfTeam(null)}
              className="mt-4 px-4 py-2 bg-slate-200 dark:bg-slate-700 rounded-lg"
            >
              Close
            </button>
          </div>
        </>
      )}
    </div>
  );
}
