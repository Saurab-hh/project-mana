import { useEffect, useState } from 'react';
import { jsPDF } from 'jspdf';
import {
  getProjects,
  getTeams,
  getProjectReport,
  getTeamReport,
  getMyPerformanceReport,
} from '../api';

export default function Reports() {
  const [projects, setProjects] = useState([]);
  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(null);

  useEffect(() => {
    Promise.all([getProjects(), getTeams().catch(() => [])])
      .then(([p, t]) => {
        setProjects(p);
        setTeams(t);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const downloadPDF = (title, fn) => {
    setGenerating(title);
    fn()
      .then((data) => {
        const doc = new jsPDF();
        doc.setFontSize(18);
        doc.text(title, 14, 20);
        doc.setFontSize(11);
        let y = 28;
        const line = (text) => {
          doc.text(String(text).substring(0, 90), 14, y);
          y += 6;
        };
        const space = () => { y += 4; };
        if (data.project) {
          line(`Project: ${data.project.name}`);
          line(`Status: ${data.project.status} | Progress: ${data.project.progress}%`);
          line(`Priority: ${data.project.priority}`);
          if (data.summary) {
            space();
            line(`Tasks: ${data.summary.completedTasks}/${data.summary.totalTasks} completed`);
          }
        }
        if (data.team) {
          line(`Team: ${data.team.name}`);
          if (data.members) {
            space();
            data.members.forEach((m) => {
              line(`${m.name}: ${m.completed || 0}/${m.total || 0} tasks`);
            });
          }
        }
        if (data.user) {
          line(`User: ${data.user.name} (${data.user.email})`);
          line(`Tasks Assigned: ${data.tasksAssigned} | Completed: ${data.tasksCompleted}`);
          line(`Completion: ${data.completionPercentage}% | Overdue: ${data.overdueTasks}`);
        }
        doc.save(`${title.replace(/\s+/g, '_')}.pdf`);
      })
      .catch((err) => alert(err?.message || 'Failed to generate PDF'))
      .finally(() => setGenerating(null));
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[40vh]">
        <div className="animate-pulse text-slate-500">Loading...</div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display font-bold text-3xl text-slate-900 dark:text-white">
          Reports & Analytics
        </h1>
        <p className="text-slate-500 dark:text-slate-400 mt-1">
          Download PDF reports
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 p-6">
          <h2 className="font-display font-semibold text-lg text-slate-900 dark:text-white mb-2">
            Individual Performance
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">
            Your tasks, completion rate, and overdue count
          </p>
          <button
            onClick={() =>
              downloadPDF('My_Performance_Report', getMyPerformanceReport)
            }
            disabled={!!generating}
            className="px-4 py-2 bg-indigo-500 hover:bg-indigo-600 disabled:opacity-50 text-white font-medium rounded-lg"
          >
            {generating === 'My_Performance_Report' ? 'Generating...' : 'Download PDF'}
          </button>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 p-6">
          <h2 className="font-display font-semibold text-lg text-slate-900 dark:text-white mb-2">
            Project Reports
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">
            Progress and task summary per project
          </p>
          <div className="space-y-2">
            {projects.length === 0 ? (
              <p className="text-slate-500 text-sm">No projects</p>
            ) : (
              projects.slice(0, 5).map((p) => (
                <div key={p._id} className="flex items-center justify-between">
                  <span className="text-slate-800 dark:text-white truncate">{p.name}</span>
                  <button
                    onClick={() =>
                      downloadPDF(`Project_${p.name}`, () => getProjectReport(p._id))
                    }
                    disabled={!!generating}
                    className="text-sm text-indigo-500 hover:underline disabled:opacity-50"
                  >
                    PDF
                  </button>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 p-6 md:col-span-2">
          <h2 className="font-display font-semibold text-lg text-slate-900 dark:text-white mb-2">
            Team Reports
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">
            Team productivity and member completion
          </p>
          <div className="flex flex-wrap gap-2">
            {teams.length === 0 ? (
              <p className="text-slate-500 text-sm">No teams</p>
            ) : (
              teams.map((t) => (
                <button
                  key={t._id}
                  onClick={() =>
                    downloadPDF(`Team_${t.name}`, () => getTeamReport(t._id))
                  }
                  disabled={!!generating}
                  className="px-4 py-2 bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 rounded-lg text-sm font-medium disabled:opacity-50"
                >
                  {t.name} (PDF)
                </button>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
