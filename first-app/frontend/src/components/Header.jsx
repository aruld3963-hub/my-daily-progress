import React, { useEffect, useState } from 'react';
import {
  Bell,
  CalendarDays,
  CheckSquare,
  Clock,
  LayoutDashboard,
  LogOut,
  Plus,
  Settings,
  Shield,
} from 'lucide-react';
import { formatClockTime, formatLongDate } from '../utils/dateUtils';

export default function Header({
  user,
  activePage,
  onNavigate,
  onAddTask,
  onLogout,
  dueCount,
}) {
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  const initial = (user?.username || user?.email || 'U').charAt(0).toUpperCase();
  const isAdmin = user?.role === 'ADMIN';

  return (
    <header className="app-header">
      <div className="header-inner">
        <div className="brand">
          <div className="brand-icon" aria-hidden="true">
            <CheckSquare size={22} />
          </div>
          <div className="brand-text">
            <h1>My Daily Progress</h1>
            <div className="brand-date">{formatLongDate(now)}</div>
          </div>
        </div>

        <nav className="nav-tabs" aria-label="Primary navigation">
          <button
            type="button"
            className={`nav-tab ${activePage === 'dashboard' ? 'active' : ''}`}
            onClick={() => onNavigate('dashboard')}
          >
            <LayoutDashboard size={16} />
            <span>Today</span>
          </button>

          <button
            type="button"
            className={`nav-tab ${activePage === 'history' ? 'active' : ''}`}
            onClick={() => onNavigate('history')}
          >
            <CalendarDays size={16} />
            <span>History</span>
          </button>

          <button
            type="button"
            className={`nav-tab ${activePage === 'settings' ? 'active' : ''}`}
            onClick={() => onNavigate('settings')}
          >
            {dueCount > 0 ? <Bell size={16} /> : <Settings size={16} />}
            <span>Reminders</span>
            {dueCount > 0 && <span className="nav-badge">{dueCount}</span>}
          </button>

          {isAdmin && (
            <button
              type="button"
              className={`nav-tab ${activePage === 'admin' ? 'active' : ''}`}
              onClick={() => onNavigate('admin')}
            >
              <Shield size={16} />
              <span>Admin</span>
            </button>
          )}
        </nav>

        <div className="header-actions">
          <div className="clock-pill tabular-nums" title="Current local time">
            <Clock size={14} />
            <span>{formatClockTime(now)}</span>
          </div>
          <button type="button" className="btn btn-primary btn-sm" onClick={onAddTask}>
            <Plus size={16} />
            <span>Add Task</span>
          </button>
          {user && (
            <div className="user-pill" title={`${user.username} (${user.email})`}>
              <span className="user-avatar" aria-hidden="true">
                {initial}
              </span>
              <span className="user-meta">
                <span className="user-name">{user.username}</span>
                <span className="user-email">{user.email}</span>
              </span>
              <button
                type="button"
                className="btn-ghost danger"
                onClick={onLogout}
                title="Logout / Switch account"
                aria-label="Logout"
              >
                <LogOut size={16} />
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
