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
          <div className="alert-banner-content">
            <Bell size={20} style={{ flexShrink: 0, marginTop: 2 }} />
            <div>
              <div className="alert-banner-title">Enable browser notifications</div>
              <div className="alert-banner-desc">
                Allow browser notifications so we can alert you if a daily task is still pending at
                its reminder time while this site is open.
              </div>
            </div>
          </div>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={onRequestPermission}
          >
            Allow Notifications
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
              <h3>No daily tasks yet</h3>
              <p>
                Add activities like English Learning, Coding Practice, or Java Spring Boot to start
                tracking your daily progress.
              </p>
              <button type="button" className="btn btn-primary" onClick={onAddTask}>
                <Plus size={16} />
                <span>Add Your First Task</span>
              </button>
            </div>
          ) : filteredTasks.length === 0 ? (
            <div className="empty-state">
              <h3>No {filter} tasks</h3>
              <p>Switch back to &ldquo;All&rdquo; to view all of today&rsquo;s activities.</p>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setFilter('all')}
              >
                Show All Tasks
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
