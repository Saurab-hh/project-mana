import { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { getMyPerformance } from '../api';

export default function Performance() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getMyPerformance()
      .then(setData)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[40vh]">
        <div className="animate-pulse text-slate-500">Loading...</div>
      </div>
    );
  }

  const cards = [
    { label: 'Tasks Assigned', value: data?.tasksAssigned ?? 0 },
    { label: 'Tasks Completed', value: data?.tasksCompleted ?? 0 },
    { label: 'Completion %', value: `${data?.completionPercentage ?? 0}%` },
    { label: 'Efficiency Score', value: `${data?.efficiencyScore ?? 0}%` },
    { label: 'Overdue Tasks', value: data?.overdueTasks ?? 0 },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display font-bold text-3xl text-slate-900 dark:text-white">
          My Performance
        </h1>
        <p className="text-slate-500 dark:text-slate-400 mt-1">
          Individual productivity and completion stats
        </p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        {cards.map((card) => (
          <div
            key={card.label}
            className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 p-5"
          >
            <p className="text-slate-500 dark:text-slate-400 text-sm font-medium">{card.label}</p>
            <p className="text-2xl font-display font-bold text-slate-900 dark:text-white mt-1">
              {card.value}
            </p>
          </div>
        ))}
      </div>

      {data?.monthlyPerformance?.length > 0 && (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 p-6">
          <h2 className="font-display font-semibold text-lg text-slate-900 dark:text-white mb-4">
            Monthly Performance (Last 6 months)
          </h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={data.monthlyPerformance}
                margin={{ top: 10, right: 10, left: 0, bottom: 20 }}
              >
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'var(--tw-bg-slate-800)',
                    border: '1px solid var(--tw-border-slate-700)',
                    borderRadius: '8px',
                  }}
                />
                <Bar dataKey="completed" fill="#6366f1" radius={[4, 4, 0, 0]} name="Completed" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {(!data?.monthlyPerformance || data.monthlyPerformance.length === 0) && (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 p-8 text-center text-slate-500">
          No monthly data yet. Complete tasks to see your trend.
        </div>
      )}
    </div>
  );
}
