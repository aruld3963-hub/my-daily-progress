import React, { useCallback, useEffect, useState } from 'react';
import { ServerCrash } from 'lucide-react';
import { api } from './api/apiClient';
import { useAuth } from './context/AuthContext';
import { useReminders } from './hooks/useReminders';
import Header from './components/Header';
import TaskModal from './components/TaskModal';
import ConfirmDeleteModal from './components/ConfirmDeleteModal';
import ToastContainer from './components/ToastContainer';
import AuthPage from './pages/AuthPage';
import DashboardPage from './pages/DashboardPage';
import HistoryPage from './pages/HistoryPage';
import SettingsPage from './pages/SettingsPage';
import AdminPage from './pages/AdminPage';

export default function App() {
  const { user, authLoading, logout } = useAuth();

  const [activePage, setActivePage] = useState('dashboard');
  const [tasks, setTasks] = useState([]);
  const [pendingTasks, setPendingTasks] = useState([]);
  const [progress, setProgress] = useState(null);
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(false);
  const [connectionError, setConnectionError] = useState('');
  const [historyRefreshSignal, setHistoryRefreshSignal] = useState(0);

  // Modals
  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  // Toasts
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((message, type = 'info') => {
    const id = `${Date.now()}-${Math.random()}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  }, []);

  const clearWorkspaceState = useCallback(() => {
    setTasks([]);
    setPendingTasks([]);
    setProgress(null);
    setSettings(null);
    setConnectionError('');
    setActivePage('dashboard');
    setTaskModalOpen(false);
    setEditingTask(null);
    setDeleteTarget(null);
  }, []);

  const loadDashboardData = useCallback(async () => {
    if (!user) return;
    try {
      const [tasksRes, pendingRes, progressRes, settingsRes] = await Promise.all([
        api.getTasks(),
        api.getPendingTasks(),
        api.getTodayProgress(),
        api.getNotificationSettings(),
      ]);
      setTasks(tasksRes);
      setPendingTasks(pendingRes);
      setProgress(progressRes);
      setSettings(settingsRes);
      setConnectionError('');
      setHistoryRefreshSignal((s) => s + 1);
    } catch (err) {
      setConnectionError(err.message || 'Cannot connect to backend.');
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (!user) {
      clearWorkspaceState();
      return;
    }
    setLoading(true);
    loadDashboardData();
  }, [user, loadDashboardData, clearWorkspaceState]);

  const {
    dueReminders,
    permission,
    requestNotificationPermission,
    sendBrowserNotification,
    checkDueReminders,
    clearLocalReminderKey,
  } = useReminders({
    userId: user?.id,
    settings,
    enabled: Boolean(user) && !loading && !connectionError,
    onNotifyToast: addToast,
  });

  function handleLogout() {
    clearWorkspaceState();
    logout();
    addToast('Logged out', 'info');
  }

  async function handleSaveTask(payload) {
    if (editingTask) {
      await api.updateTask(editingTask.id, payload);
      clearLocalReminderKey(editingTask.id);
      addToast('Task updated', 'success');
    } else {
      await api.createTask(payload);
      addToast('Task added', 'success');
    }
    await loadDashboardData();
    await checkDueReminders();
  }

  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.deleteTask(deleteTarget.id);
      clearLocalReminderKey(deleteTarget.id);
      addToast('Task deleted', 'info');
      setDeleteTarget(null);
      await loadDashboardData();
      await checkDueReminders();
    } catch (err) {
      addToast(err.message || 'Delete failed', 'error');
    } finally {
      setDeleting(false);
    }
  }

  async function handleToggleTask(task) {
    const nextState = !task.completed;
    try {
      await api.toggleTaskCompletion(task.id, nextState);
      addToast(nextState ? 'Completed' : 'Marked pending', nextState ? 'success' : 'info');
      await loadDashboardData();
      await checkDueReminders();
    } catch (err) {
      addToast(err.message || 'Update failed', 'error');
    }
  }

  async function handleReminderMarkDone(taskId) {
    try {
      await api.toggleTaskCompletion(taskId, true);
      addToast('Completed', 'success');
      await loadDashboardData();
      await checkDueReminders();
    } catch (err) {
      addToast(err.message || 'Update failed', 'error');
    }
  }

  async function handleReminderSnooze(taskId) {
    const mins = settings?.snoozeDurationMinutes || 15;
    try {
      await api.snoozeReminder(taskId, mins);
      clearLocalReminderKey(taskId);
      addToast(`Snoozed ${mins}m`, 'info');
      await loadDashboardData();
      await checkDueReminders();
    } catch (err) {
      addToast(err.message || 'Snooze failed', 'error');
    }
  }

  async function handleReminderDismiss(taskId) {
    try {
      await api.dismissReminder(taskId);
      addToast('Dismissed', 'info');
      await loadDashboardData();
      await checkDueReminders();
    } catch (err) {
      addToast(err.message || 'Dismiss failed', 'error');
    }
  }

  async function handleSaveSettings(newSettings) {
    try {
      const updated = await api.updateNotificationSettings(newSettings);
      setSettings(updated);
      addToast('Settings saved', 'success');
      await checkDueReminders();
    } catch (err) {
      addToast(err.message || 'Save failed', 'error');
    }
  }

  async function handleRequestPermission() {
    const result = await requestNotificationPermission();
    if (result === 'granted') {
      addToast('Notifications allowed', 'success');
    } else if (result === 'denied') {
      addToast('Notifications blocked', 'warning');
    }
  }

  if (authLoading) {
    return (
      <div className="loading-state" style={{ minHeight: '100vh', justifyContent: 'center' }}>
        <div className="spinner" />
        <span>Loading...</span>
      </div>
    );
  }

  if (!user) {
    return (
      <>
        <AuthPage onAuthSuccess={(msg) => addToast(msg, 'success')} />
        <ToastContainer toasts={toasts} />
      </>
    );
  }

  return (
    <div className="app-shell">
      <Header
        user={user}
        activePage={activePage}
        onNavigate={setActivePage}
        onAddTask={() => {
          setEditingTask(null);
          setTaskModalOpen(true);
        }}
        onLogout={handleLogout}
        dueCount={dueReminders.length}
      />

      <main className="main-container">
        {connectionError && (
          <div className="alert-banner error" role="alert">
            <div className="alert-banner-content">
              <ServerCrash size={20} style={{ flexShrink: 0, marginTop: 2 }} />
              <div>
                <div className="alert-banner-title">Connection Error</div>
                <div className="alert-banner-desc">{connectionError}</div>
              </div>
            </div>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => {
                setLoading(true);
                loadDashboardData();
              }}
            >
              Retry
            </button>
          </div>
        )}

        {loading ? (
          <div className="loading-state">
            <div className="spinner" />
            <span>Loading...</span>
          </div>
        ) : activePage === 'dashboard' ? (
          <DashboardPage
            tasks={tasks}
            pendingTasks={pendingTasks}
            progress={progress}
            dueReminders={dueReminders}
            settings={settings}
            permission={permission}
            onRequestPermission={handleRequestPermission}
            onAddTask={() => {
              setEditingTask(null);
              setTaskModalOpen(true);
            }}
            onEditTask={(task) => {
              setEditingTask(task);
              setTaskModalOpen(true);
            }}
            onDeleteTask={(task) => setDeleteTarget(task)}
            onToggleTask={handleToggleTask}
            onReminderMarkDone={handleReminderMarkDone}
            onReminderSnooze={handleReminderSnooze}
            onReminderDismiss={handleReminderDismiss}
          />
        ) : activePage === 'history' ? (
          <HistoryPage key={user.id} refreshSignal={historyRefreshSignal} />
        ) : activePage === 'admin' && user.role === 'ADMIN' ? (
          <AdminPage currentUser={user} onToast={addToast} />
        ) : (
          <SettingsPage
            settings={settings}
            permission={permission}
            onSaveSettings={handleSaveSettings}
            onRequestPermission={handleRequestPermission}
            onSendTestNotification={sendBrowserNotification}
          />
        )}
      </main>

      <footer className="app-footer">
        My Daily Progress &bull; {user.email}
      </footer>

      <TaskModal
        isOpen={taskModalOpen}
        editingTask={editingTask}
        onClose={() => {
          setTaskModalOpen(false);
          setEditingTask(null);
        }}
        onSave={handleSaveTask}
      />

      <ConfirmDeleteModal
        task={deleteTarget}
        deleting={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
      />

      <ToastContainer toasts={toasts} />
    </div>
  );
}
