import { useState, useEffect } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { getNotifications, markNotificationRead, markAllNotificationsRead } from '../api';

const navItems = [
  { to: '/', label: 'Dashboard', icon: '📊' },
  { to: '/projects', label: 'Projects', icon: '📁' },
  { to: '/tasks', label: 'Tasks', icon: '✓' },
  { to: '/teams', label: 'Teams', icon: '👥' },
  { to: '/performance', label: 'My Performance', icon: '📈' },
  { to: '/reports', label: 'Reports', icon: '📄' },
  { to: '/calendar', label: 'Calendar', icon: '📅' },
];

export default function Layout({ children }) {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState([]);
  const [notifOpen, setNotifOpen] = useState(false);

  useEffect(() => {
    getNotifications()
      .then(setNotifications)
      .catch(() => {});
  }, []);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const handleMarkRead = (id) => {
    markNotificationRead(id)
      .then(() => setNotifications((prev) => prev.map((n) => (n._id === id ? { ...n, read: true } : n))))
      .catch(() => {});
  };

  const handleMarkAllRead = () => {
    markAllNotificationsRead()
      .then(() => setNotifications((prev) => prev.map((n) => ({ ...n, read: true }))))
      .catch(() => {});
  };

  const sidebarClass =
    'w-56 bg-slate-900/90 dark:bg-slate-900/90 border-r border-slate-800 flex flex-col fixed left-0 top-0 h-full';
  const mainClass = 'flex-1 ml-56 p-6 min-h-screen bg-slate-100 dark:bg-slate-950';

  return (
    <div className="min-h-screen flex">
      <aside className={sidebarClass}>
        <div className="p-5 border-b border-slate-800">
          <h1 className="font-display font-bold text-xl text-white tracking-tight">
            Project Manager
          </h1>
        </div>
        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          {navItems.map(({ to, label, icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-lg font-medium transition-colors ${
                  isActive
                    ? 'bg-indigo-500/20 text-indigo-300'
                    : 'text-slate-400 hover:bg-slate-800/50 hover:text-slate-200'
                }`
              }
            >
              <span className="text-lg">{icon}</span>
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="p-4 border-t border-slate-800 space-y-2">
          <div className="flex items-center gap-2 px-4 py-2 text-slate-400 text-sm">
            <span className="w-8 h-8 rounded-full bg-indigo-500/30 flex items-center justify-center text-indigo-300 font-medium">
              {user?.name?.charAt(0)?.toUpperCase() || '?'}
            </span>
            <div className="truncate">
              <p className="text-slate-200 font-medium truncate">{user?.name}</p>
              <p className="text-xs text-slate-500 capitalize">{user?.role?.replace('_', ' ')}</p>
            </div>
          </div>
          <button
            onClick={() => {
              logout();
              navigate('/login');
            }}
            className="w-full px-4 py-2 text-left text-sm text-slate-400 hover:bg-slate-800/50 hover:text-red-400 rounded-lg"
          >
            Sign out
          </button>
        </div>
      </aside>

      <div className={mainClass}>
        <header className="flex items-center justify-end gap-4 mb-6">
          <button
            onClick={toggleTheme}
            className="p-2 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
            title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
          >
            {theme === 'dark' ? '☀️' : '🌙'}
          </button>
          <div className="relative">
            <button
              onClick={() => setNotifOpen(!notifOpen)}
              className="relative p-2 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700"
            >
              🔔
              {unreadCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-red-500 text-white text-xs flex items-center justify-center">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </button>
            {notifOpen && (
              <>
                <div className="fixed inset-0 z-10" onClick={() => setNotifOpen(false)} />
                <div className="absolute right-0 top-full mt-2 w-80 max-h-96 overflow-y-auto bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl shadow-xl z-20">
                  <div className="p-3 border-b border-slate-200 dark:border-slate-700 flex justify-between items-center">
                    <span className="font-medium text-slate-800 dark:text-white">Notifications</span>
                    {unreadCount > 0 && (
                      <button
                        onClick={handleMarkAllRead}
                        className="text-xs text-indigo-500 hover:underline"
                      >
                        Mark all read
                      </button>
                    )}
                  </div>
                  <ul>
                    {notifications.length === 0 ? (
                      <li className="p-4 text-slate-500 text-sm">No notifications</li>
                    ) : (
                      notifications.slice(0, 20).map((n) => (
                        <li
                          key={n._id}
                          className={`p-3 border-b border-slate-100 dark:border-slate-700 last:border-0 ${
                            !n.read ? 'bg-indigo-500/5' : ''
                          }`}
                        >
                          <button
                            onClick={() => {
                              handleMarkRead(n._id);
                              if (n.link) navigate(n.link);
                              setNotifOpen(false);
                            }}
                            className="text-left w-full"
                          >
                            <p className="font-medium text-slate-800 dark:text-white text-sm">
                              {n.title}
                            </p>
                            <p className="text-xs text-slate-500 mt-0.5">{n.message}</p>
                          </button>
                        </li>
                      ))
                    )}
                  </ul>
                </div>
              </>
            )}
          </div>
        </header>
        {children}
      </div>
    </div>
  );
}
