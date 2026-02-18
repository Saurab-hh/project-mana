import { useEffect, useState } from 'react';
import { getTasks } from '../api';

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

function toDateKey(d) {
  if (!d) return null;
  const date = new Date(d);
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export default function Calendar() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [date, setDate] = useState(() => {
    const d = new Date();
    return new Date(d.getFullYear(), d.getMonth(), 1);
  });

  useEffect(() => {
    getTasks()
      .then(setTasks)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const year = date.getFullYear();
  const month = date.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const prevMonthDays = new Date(year, month, 0).getDate();

  const days = [];
  for (let i = firstDay - 1; i >= 0; i--) {
    days.push({ day: prevMonthDays - i, isCurrent: false });
  }
  for (let d = 1; d <= daysInMonth; d++) {
    days.push({ day: d, isCurrent: true });
  }
  const remaining = 42 - days.length;
  for (let d = 1; d <= remaining; d++) {
    days.push({ day: d, isCurrent: false });
  }

  const taskByDate = tasks.reduce((acc, task) => {
    const key = toDateKey(task.deadline);
    if (!key) return acc;
    acc[key] = (acc[key] || []).concat(task);
    return acc;
  }, {});

  const toKey = (day, isCurrent) => {
    if (!isCurrent) return null;
    const d = day < 10 ? `0${day}` : String(day);
    const m = month + 1 < 10 ? `0${month + 1}` : String(month + 1);
    return `${year}-${m}-${d}`;
  };

  const prevMonth = () => setDate(new Date(year, month - 1, 1));
  const nextMonth = () => setDate(new Date(year, month + 1, 1));
  const today = new Date();
  const isCurrentMonth = today.getFullYear() === year && today.getMonth() === month;
  const todayDate = isCurrentMonth ? today.getDate() : null;
  const todayStr = toDateKey(today);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[40vh]">
        <div className="animate-pulse text-slate-500">Loading calendar...</div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display font-bold text-3xl text-slate-900 dark:text-white">Calendar</h1>
        <p className="text-slate-500 dark:text-slate-400 mt-1">Tasks by deadline</p>
      </div>

      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={prevMonth}
              className="p-2 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400"
            >
              ←
            </button>
            <h2 className="font-display font-semibold text-xl text-slate-900 dark:text-white">
              {MONTHS[month]} {year}
            </h2>
            <button
              onClick={nextMonth}
              className="p-2 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400"
            >
              →
            </button>
          </div>
        </div>
        <div className="p-4">
          <div className="calendar-grid gap-1">
            {DAYS.map((d) => (
              <div key={d} className="py-2 text-center text-xs font-medium text-slate-500">
                {d}
              </div>
            ))}
            {days.map(({ day, isCurrent }, i) => {
              const key = toKey(day, isCurrent);
              const taskList = key ? taskByDate[key] || [] : [];
              const isToday = isCurrent && day === todayDate;
              return (
                <div
                  key={i}
                  className={`min-h-[80px] p-2 rounded-lg border ${
                    isCurrent
                      ? 'bg-slate-50 dark:bg-slate-800/50 border-slate-200 dark:border-slate-700'
                      : 'bg-slate-100/50 dark:bg-slate-900/30 border-slate-200 dark:border-slate-800 text-slate-500'
                  } ${isToday ? 'ring-2 ring-indigo-500' : ''}`}
                >
                  <span
                    className={`text-sm font-medium ${
                      isToday ? 'text-indigo-500' : isCurrent ? 'text-slate-800 dark:text-slate-300' : ''
                    }`}
                  >
                    {day}
                  </span>
                  <div className="mt-1 space-y-0.5">
                    {taskList.slice(0, 2).map((t) => (
                      <div
                        key={t._id}
                        className="text-xs truncate px-1.5 py-0.5 rounded bg-indigo-500/20 text-indigo-600 dark:text-indigo-300"
                        title={t.title}
                      >
                        {t.title}
                      </div>
                    ))}
                    {taskList.length > 2 && (
                      <div className="text-xs text-slate-500">+{taskList.length - 2} more</div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 p-6">
        <h2 className="font-display font-semibold text-lg text-slate-900 dark:text-white mb-4">
          Upcoming deadlines
        </h2>
        <ul className="space-y-2">
          {Object.entries(taskByDate)
            .filter(([d]) => d >= todayStr)
            .sort()
            .slice(0, 10)
            .map(([dueDate, list]) =>
              list.map((task) => (
                <li
                  key={task._id}
                  className="flex items-center justify-between py-2 border-b border-slate-200 dark:border-slate-800 last:border-0"
                >
                  <span className="text-slate-800 dark:text-white">{task.title}</span>
                  <span className="text-slate-500 text-sm">{dueDate}</span>
                </li>
              ))
            )}
          {Object.keys(taskByDate).filter((d) => d >= todayStr).length === 0 && (
            <li className="text-slate-500 text-sm">No upcoming deadlines.</li>
          )}
        </ul>
      </div>
    </div>
  );
}
