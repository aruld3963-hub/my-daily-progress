import React, { useCallback, useEffect, useState } from 'react';
import {
  Activity,
  Ban,
  CheckCircle2,
  Circle,
  Eye,
  Flame,
  Lock,
  RefreshCw,
  Search,
  ShieldCheck,
  Trash2,
  TrendingUp,
  Trophy,
  Users,
  X,
} from 'lucide-react';
import { api } from '../api/apiClient';
import {
  formatDateTimeTime,
  formatLongDate,
  formatShortDate,
  getTodayIsoDate,
} from '../utils/dateUtils';

export default function AdminPage({ currentUser, onToast }) {
  const [overview, setOverview] = useState(null);
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Selected user drill-down
  const [selectedUserId, setSelectedUserId] = useState(null);
  const [detailDate, setDetailDate] = useState(getTodayIsoDate());
  const [userDetail, setUserDetail] = useState(null);
  const [loadingDetail, setLoadingDetail] = useState(false);

  // Delete confirmation
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadAdminData = useCallback(async (searchValue = '') => {
    setError('');
    try {
      const [overviewRes, usersRes] = await Promise.all([
        api.getAdminOverview(),
        api.getAdminUsers(searchValue),
      ]);
      setOverview(overviewRes);
      setUsers(usersRes);
    } catch (err) {
      setError(err.message || 'Unable to load admin dashboard data.');
    } finally {
      setLoading(false);
    }
  }, []);

  const loadUserDetail = useCallback(async (userId, date) => {
    if (!userId) return;
    setLoadingDetail(true);
    try {
      const detail = await api.getAdminUserDetail(userId, date);
      setUserDetail(detail);
    } catch (err) {
      if (onToast) onToast(err.message || 'Could not load user progress.', 'error');
    } finally {
      setLoadingDetail(false);
    }
  }, [onToast]);

  useEffect(() => {
    loadAdminData('');
  }, [loadAdminData]);

  useEffect(() => {
    const id = setTimeout(() => {
      loadAdminData(search);
    }, 250);
    return () => clearTimeout(id);
  }, [search, loadAdminData]);

  useEffect(() => {
    if (selectedUserId) {
      loadUserDetail(selectedUserId, detailDate);
    }
  }, [selectedUserId, detailDate, loadUserDetail]);

  async function handleToggleStatus(targetUser) {
    const nextEnabled = !targetUser.enabled;
    try {
      await api.updateAdminUserStatus(targetUser.id, nextEnabled);
      if (onToast) {
        onToast(
          nextEnabled
            ? `Enabled account "${targetUser.username}".`
            : `Disabled account "${targetUser.username}".`,
          nextEnabled ? 'success' : 'warning'
        );
      }
      await loadAdminData(search);
      if (selectedUserId === targetUser.id) {
        await loadUserDetail(targetUser.id, detailDate);
      }
    } catch (err) {
      if (onToast) onToast(err.message || 'Could not update account status.', 'error');
    }
  }

  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.deleteAdminUser(deleteTarget.id);
      if (onToast) onToast(`Deleted user "${deleteTarget.username}".`, 'info');
      if (selectedUserId === deleteTarget.id) {
        setSelectedUserId(null);
        setUserDetail(null);
      }
      setDeleteTarget(null);
      await loadAdminData(search);
    } catch (err) {
      if (onToast) onToast(err.message || 'Could not delete user.', 'error');
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div>
      <div className="section-header" style={{ marginBottom: 20 }}>
        <div>
          <h2 className="section-title" style={{ fontSize: '1.35rem' }}>
            <ShieldCheck size={24} color="#4f46e5" />
            <span>Admin Control Panel</span>
          </h2>
          <p style={{ fontSize: '0.86rem', color: 'var(--text-muted)', marginTop: 2 }}>
            Monitor all registered users, view each person&rsquo;s daily progress, and manage
            accounts.
          </p>
        </div>
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={() => loadAdminData(search)}
        >
          <RefreshCw size={15} />
          <span>Refresh</span>
        </button>
      </div>

      {error && (
        <div className="alert-banner error">
          <span>{error}</span>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => loadAdminData(search)}
          >
            Retry
          </button>
        </div>
      )}

      <div className="stats-row">
        <div className="stat-card">
          <div className="stat-icon indigo">
            <Users size={20} />
          </div>
          <div>
            <div className="stat-value tabular-nums">{overview?.totalUsers ?? 0}</div>
            <div className="stat-label">Total Registered Users</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon emerald">
            <Activity size={20} />
          </div>
          <div>
            <div className="stat-value tabular-nums">{overview?.activeUsersToday ?? 0}</div>
            <div className="stat-label">Active Today</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon amber">
            <Trophy size={20} />
          </div>
          <div>
            <div className="stat-value tabular-nums">{overview?.usersCompletedAllToday ?? 0}</div>
            <div className="stat-label">100% Done Today</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon sky">
            <TrendingUp size={20} />
          </div>
          <div>
            <div className="stat-value tabular-nums">
              {overview?.averageCompletionToday ?? 0}%
            </div>
            <div className="stat-label">Average Progress Today</div>
          </div>
        </div>
      </div>

      <div className={`admin-layout ${selectedUserId ? 'with-detail' : ''}`}>
        <section className="card" style={{ padding: 0, overflow: 'hidden' }}>
          <div className="admin-table-toolbar">
            <div className="input-with-icon" style={{ flex: 1, maxWidth: 340 }}>
              <Search size={16} className="input-icon" />
              <input
                type="text"
                className="form-input with-left-icon"
                placeholder="Search by username or email..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <div className="admin-privacy-pill">
              <Lock size={13} />
              <span>Passwords are BCrypt-hashed &amp; hidden</span>
            </div>
          </div>

          {loading ? (
            <div className="loading-state">
              <div className="spinner" />
              <span>Loading users from MySQL...</span>
            </div>
          ) : users.length === 0 ? (
            <div style={{ padding: '40px 20px', textAlign: 'center', color: 'var(--text-muted)' }}>
              No matching users found.
            </div>
          ) : (
            <div className="table-scroll">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>User</th>
                    <th>Role</th>
                    <th>Today&rsquo;s Progress</th>
                    <th>Streak</th>
                    <th>Status</th>
                    <th style={{ textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((u) => {
                    const isSelf = u.id === currentUser?.id;
                    const isSelected = selectedUserId === u.id;
                    const initial = (u.username || u.email || 'U').charAt(0).toUpperCase();

                    return (
                      <tr key={u.id} className={isSelected ? 'selected' : ''}>
                        <td>
                          <div className="admin-user-cell">
                            <span className="user-avatar">{initial}</span>
                            <div>
                              <div className="admin-username">
                                {u.username}
                                {isSelf && <span className="you-tag">You</span>}
                              </div>
                              <div className="admin-email">{u.email}</div>
                            </div>
                          </div>
                        </td>
                        <td>
                          <span className={`role-badge ${u.role === 'ADMIN' ? 'admin' : 'user'}`}>
                            {u.role}
                          </span>
                        </td>
                        <td>
                          <div className="admin-progress-cell">
                            <div className="admin-progress-meta tabular-nums">
                              <span>
                                {u.completedTasksToday}/{u.totalTasksToday} done
                              </span>
                              <strong>{u.completionPercentageToday}%</strong>
                            </div>
                            <div className="mini-progress-track">
                              <div
                                className={`mini-progress-fill ${
                                  u.completionPercentageToday === 100
                                    ? 'done'
                                    : u.completionPercentageToday < 40
                                    ? 'low'
                                    : ''
                                }`}
                                style={{ width: `${u.completionPercentageToday}%` }}
                              />
                            </div>
                          </div>
                        </td>
                        <td className="tabular-nums">
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                            <Flame size={14} color={u.currentStreak > 0 ? '#ea580c' : '#94a3b8'} />
                            {u.currentStreak}d
                          </span>
                        </td>
                        <td>
                          <span className={`status-pill ${u.enabled ? 'active' : 'disabled'}`}>
                            {u.enabled ? 'Active' : 'Disabled'}
                          </span>
                        </td>
                        <td>
                          <div className="admin-row-actions">
                            <button
                              type="button"
                              className="btn btn-secondary btn-sm"
                              onClick={() => {
                                setSelectedUserId(u.id);
                                setDetailDate(getTodayIsoDate());
                              }}
                              title="View user progress details"
                            >
                              <Eye size={14} />
                              <span>View</span>
                            </button>
                            {!isSelf && (
                              <>
                                <button
                                  type="button"
                                  className="btn-ghost"
                                  onClick={() => handleToggleStatus(u)}
                                  title={u.enabled ? 'Disable user' : 'Enable user'}
                                  aria-label={u.enabled ? `Disable ${u.username}` : `Enable ${u.username}`}
                                >
                                  {u.enabled ? (
                                    <Ban size={16} color="#d97706" />
                                  ) : (
                                    <CheckCircle2 size={16} color="#059669" />
                                  )}
                                </button>
                                <button
                                  type="button"
                                  className="btn-ghost danger"
                                  onClick={() => setDeleteTarget(u)}
                                  title="Delete user account"
                                  aria-label={`Delete ${u.username}`}
                                >
                                  <Trash2 size={16} />
                                </button>
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {selectedUserId && (
          <aside className="card admin-detail-panel" aria-label="Selected user progress">
            <div className="section-header" style={{ marginBottom: 12 }}>
              <div>
                <h3 style={{ fontSize: '1.05rem', fontWeight: 800 }}>
                  {userDetail?.user?.username || 'Loading...'}
                </h3>
                <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                  {userDetail?.user?.email}
                </p>
              </div>
              <button
                type="button"
                className="btn-ghost"
                onClick={() => {
                  setSelectedUserId(null);
                  setUserDetail(null);
                }}
                aria-label="Close detail panel"
              >
                <X size={18} />
              </button>
            </div>

            <div className="form-group" style={{ marginBottom: 14 }}>
              <label className="form-label" htmlFor="admin-detail-date">
                Inspect Date
              </label>
              <input
                id="admin-detail-date"
                type="date"
                className="form-input"
                value={detailDate}
                onChange={(e) => setDetailDate(e.target.value)}
              />
            </div>

            {loadingDetail ? (
              <div className="loading-state" style={{ padding: '28px 10px' }}>
                <div className="spinner" />
                <span>Loading user tasks...</span>
              </div>
            ) : userDetail ? (
              <>
                <div className="admin-detail-summary">
                  <span>{formatLongDate(userDetail.selectedDate)}</span>
                  <strong className="tabular-nums">
                    {userDetail.completedTasksOnDate}/{userDetail.totalTasksOnDate} (
                    {userDetail.completionPercentageOnDate}%)
                  </strong>
                </div>

                {userDetail.tasks.length === 0 ? (
                  <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)', marginTop: 12 }}>
                    No task logs recorded for this user on the selected date.
                  </p>
                ) : (
                  <div className="detail-task-list">
                    {userDetail.tasks.map((t) => (
                      <div key={t.logId} className="detail-task-item">
                        <div className="detail-task-left">
                          {t.completed ? (
                            <CheckCircle2 size={16} color="#059669" />
                          ) : (
                            <Circle size={16} color="#94a3b8" />
                          )}
                          <div>
                            <div
                              style={{
                                fontWeight: 600,
                                fontSize: '0.86rem',
                                textDecoration: t.completed ? 'line-through' : 'none',
                                color: t.completed ? 'var(--text-muted)' : 'var(--text-primary)',
                              }}
                            >
                              {t.title}
                            </div>
                            <div style={{ fontSize: '0.73rem', color: 'var(--text-muted)' }}>
                              {t.category}
                              {t.completedAt ? ` • Done ${formatDateTimeTime(t.completedAt)}` : ' • Pending'}
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {userDetail.recentHistory.length > 0 && (
                  <div style={{ marginTop: 20 }}>
                    <h4 style={{ fontSize: '0.85rem', fontWeight: 700, marginBottom: 6 }}>
                      Recent Daily History
                    </h4>
                    <div className="mini-chart" style={{ height: 100 }}>
                      {userDetail.recentHistory.slice(-7).map((h) => (
                        <div key={h.date} className="mini-chart-col">
                          <span className="mini-chart-label tabular-nums">
                            {h.completionPercentage}%
                          </span>
                          <div className="mini-chart-bar-wrap">
                            <div
                              className={`mini-chart-bar ${
                                h.completionPercentage === 100 ? 'perfect' : ''
                              }`}
                              style={{ height: `${Math.max(h.completionPercentage, 4)}%` }}
                            />
                          </div>
                          <span className="mini-chart-label">{formatShortDate(h.date)}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </>
            ) : null}
          </aside>
        )}
      </div>

      {deleteTarget && (
        <div className="modal-backdrop" role="dialog" aria-modal="true">
          <div className="modal" style={{ maxWidth: 420 }}>
            <div className="modal-header">
              <h2>Delete User Account</h2>
              <button
                type="button"
                className="btn-ghost"
                onClick={() => setDeleteTarget(null)}
                aria-label="Close"
              >
                <X size={20} />
              </button>
            </div>
            <div className="modal-body">
              <p style={{ fontSize: '0.92rem', color: 'var(--text-secondary)' }}>
                Are you sure you want to permanently delete{' '}
                <strong>{deleteTarget.username}</strong> ({deleteTarget.email}) and all of their
                tasks and history from MySQL?
              </p>
            </div>
            <div className="modal-footer">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setDeleteTarget(null)}
                disabled={deleting}
              >
                Cancel
              </button>
              <button
                type="button"
                className="btn btn-danger"
                onClick={handleConfirmDelete}
                disabled={deleting}
              >
                {deleting ? 'Deleting...' : 'Delete User'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
