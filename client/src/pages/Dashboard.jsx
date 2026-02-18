import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';
import {
  getDashboardStats,
  getProjectProgressChart,
  getIndividualProductivityChart,
  getTeams,
  getTeamPerformanceChart,
} from '../api';

const COLORS = ['#6366f1', '#8b5cf6', '#a855f7', '#d946ef', '#ec4899'];

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [projectChart, setProjectChart] = useState([]);
  const [productivityChart, setProductivityChart] = useState([]);
  const [teams, setTeams] = useState([]);
  const [teamChart, setTeamChart] = useState([]);
  const [selectedTeam, setSelectedTeam] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      getDashboardStats(),
      getProjectProgressChart(),
      getIndividualProductivityChart(),
      getTeams(),
    ])
      .then(([s, pc, pr, t]) => {
        setStats(s);
        setProjectChart(pc);
        setProductivityChart(pr);
        setTeams(t);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!selectedTeam) {
      setTeamChart([]);
      return;
    }
    getTeamPerformanceChart(selectedTeam)
      .then(setTeamChart)
      .catch(() => setTeamChart([]));
  }, [selectedTeam]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[40vh]">
        <div className="animate-pulse text-slate-500">Loading dashboard...</div>
      </div>
    );
  }

  const cards = [
    {
      label: 'Total Projects',
      value: stats?.totalProjects ?? 0,
      class: 'from-indigo-500/20 to-indigo-600/10 border-indigo-500/30',
    },
    {
      label: 'Active Projects',
      value: stats?.activeProjects ?? 0,
      class: 'from-cyan-500/20 to-cyan-600/10 border-cyan-500/30',
    },
    {
      label: 'Completed Projects',
      value: stats?.completedProjects ?? 0,
      class: 'from-emerald-500/20 to-emerald-600/10 border-emerald-500/30',
    },
    {
      label: 'Overdue Tasks',
      value: stats?.overdueTasks ?? 0,
      class: 'from-amber-500/20 to-amber-600/10 border-amber-500/30',
    },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display font-bold text-3xl text-slate-900 dark:text-white">
          Dashboard
        </h1>
        <p className="text-slate-500 dark:text-slate-400 mt-1">
          Overview of projects and performance
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((card) => (
          <div
            key={card.label}
            className={`rounded-xl border bg-gradient-to-br ${card.class} p-5 transition-transform hover:scale-[1.02]`}
          >
            <p className="text-slate-600 dark:text-slate-400 text-sm font-medium">{card.label}</p>
            <p className="text-2xl font-display font-bold text-slate-900 dark:text-white mt-1">
              {card.value}
            </p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 p-6">
          <h2 className="font-display font-semibold text-lg text-slate-900 dark:text-white mb-4">
            Project Progress (%)
          </h2>
          {projectChart.length === 0 ? (
            <p className="text-slate-500 text-sm">No project data yet.</p>
          ) : (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={projectChart} margin={{ top: 10, right: 10, left: 0, bottom: 20 }}>
                  <XAxis
                    dataKey="name"
                    tick={{ fontSize: 11 }}
                    tickFormatter={(v) => (v?.length > 12 ? v.slice(0, 12) + '…' : v)}
                  />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'var(--tw-bg-slate-800)',
                      border: '1px solid var(--tw-border-slate-700)',
                      borderRadius: '8px',
                    }}
                  />
                  <Bar dataKey="progress" fill="#6366f1" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 p-6">
          <h2 className="font-display font-semibold text-lg text-slate-900 dark:text-white mb-4">
            Individual Productivity (Last 6 months)
          </h2>
          {productivityChart.length === 0 ? (
            <p className="text-slate-500 text-sm">No completed tasks yet.</p>
          ) : (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={productivityChart} margin={{ top: 10, right: 10, left: 0, bottom: 20 }}>
                  <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'var(--tw-bg-slate-800)',
                      border: '1px solid var(--tw-border-slate-700)',
                      borderRadius: '8px',
                    }}
                  />
                  <Bar dataKey="completed" fill="#8b5cf6" radius={[4, 4, 0, 0]} name="Completed" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>

      {teams.length > 0 && (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display font-semibold text-lg text-slate-900 dark:text-white">
              Team Performance
            </h2>
            <select
              value={selectedTeam}
              onChange={(e) => setSelectedTeam(e.target.value)}
              className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-800 dark:text-white text-sm"
            >
              <option value="">Select team</option>
              {teams.map((t) => (
                <option key={t._id} value={t._id}>
                  {t.name}
                </option>
              ))}
            </select>
          </div>
          {teamChart.length === 0 ? (
            <p className="text-slate-500 text-sm">
              {selectedTeam ? 'No task data for this team.' : 'Select a team.'}
            </p>
          ) : (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={teamChart}
                    dataKey="completed"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    label={({ name, completed }) => `${name}: ${completed}`}
                  >
                    {teamChart.map((_, i) => (
                      <Cell key={i} fill={COLORS[i % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      )}

      <div className="flex gap-4">
        <Link
          to="/projects"
          className="px-4 py-2 bg-indigo-500 hover:bg-indigo-600 text-white font-medium rounded-lg transition-colors"
        >
          View Projects
        </Link>
        <Link
          to="/tasks"
          className="px-4 py-2 bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 text-slate-800 dark:text-white font-medium rounded-lg transition-colors"
        >
          View Tasks
        </Link>
      </div>
    </div>
  );
}
