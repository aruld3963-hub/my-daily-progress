import React, { useMemo, useState } from 'react';
import { Bell, CheckSquare, Plus } from 'lucide-react';
import ProgressSummaryCard from '../components/ProgressSummaryCard';
import InAppReminderBanner from '../components/InAppReminderBanner';
import TaskCard from '../components/TaskCard';
import PendingTasksPanel from '../components/PendingTasksPanel';

export default function DashboardPage({
  tasks,
  pendingTasks,
  progress,
  dueReminders,
  settings,
  permission,
  onRequestPermission,
  onAddTask,
  onEditTask,
  onDeleteTask,
  onToggleTask,
  onReminderMarkDone,
  onReminderSnooze,
  onReminderDismiss,
}) {
  const [filter, setFilter] = useState('all');

  const filteredTasks = useMemo(() => {
    if (filter === 'pending') return tasks.filter((t) => !t.completed);
    if (filter === 'completed') return tasks.filter((t) => t.completed);
    return tasks;
  }, [tasks, filter]);

  const showPermissionPrompt =
    settings?.browserNotificationsEnabled && permission === 'default';

  return (
    <div>
      {showPermissionPrompt && (
        <div className="alert-banner info">
          <div className="alert-banner-content" style={{ alignItems: 'center' }}>
            <Bell size={18} style={{ flexShrink: 0 }} />
            <div className="alert-banner-title" style={{ marginBottom: 0 }}>
              Browser Notifications
            </div>
          </div>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={onRequestPermission}
          >
            Allow
          </button>
        </div>
      )}

      <ProgressSummaryCard progress={progress} />

      {settings?.inAppRemindersEnabled && (
        <InAppReminderBanner
          reminders={dueReminders}
          snoozeMinutes={settings?.snoozeDurationMinutes || 15}
          onMarkDone={onReminderMarkDone}
          onSnooze={onReminderSnooze}
          onDismiss={onReminderDismiss}
        />
      )}

      <div className="dashboard-grid">
        <section aria-label="Daily checklist">
          <div className="section-header">
            <h2 className="section-title">
              <CheckSquare size={20} color="#4f46e5" />
              <span>Daily Checklist</span>
              <span className="count-pill">{tasks.length}</span>
            </h2>

            <div className="filter-pills" role="group" aria-label="Filter tasks">
              <button
                type="button"
                className={`filter-pill ${filter === 'all' ? 'active' : ''}`}
                onClick={() => setFilter('all')}
              >
                All ({tasks.length})
              </button>
              <button
                type="button"
                className={`filter-pill ${filter === 'pending' ? 'active' : ''}`}
                onClick={() => setFilter('pending')}
              >
                Pending ({pendingTasks.length})
              </button>
              <button
                type="button"
                className={`filter-pill ${filter === 'completed' ? 'active' : ''}`}
                onClick={() => setFilter('completed')}
              >
                Completed ({tasks.length - pendingTasks.length})
              </button>
            </div>
          </div>

          {tasks.length === 0 ? (
            <div className="empty-state">
              <h3 style={{ marginBottom: 14 }}>No tasks</h3>
              <button type="button" className="btn btn-primary" onClick={onAddTask}>
                <Plus size={16} />
                <span>Add Task</span>
              </button>
            </div>
          ) : filteredTasks.length === 0 ? (
            <div className="empty-state">
              <h3 style={{ marginBottom: 14 }}>No {filter} tasks</h3>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setFilter('all')}
              >
                Show All
              </button>
            </div>
          ) : (
            <div className="task-list">
              {filteredTasks.map((task) => (
                <TaskCard
                  key={task.id}
                  task={task}
                  onToggle={onToggleTask}
                  onEdit={onEditTask}
                  onDelete={onDeleteTask}
                />
              ))}
            </div>
          )}
        </section>

        <PendingTasksPanel
          pendingTasks={pendingTasks}
          totalTasks={tasks.length}
          onMarkDone={onToggleTask}
        />
      </div>
    </div>
  );
}
