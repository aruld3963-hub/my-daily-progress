import React from 'react';
import { BellRing, Check, Clock, X } from 'lucide-react';
import { formatOverdueDuration, formatReminderTime } from '../utils/dateUtils';

export default function InAppReminderBanner({
  reminders,
  snoozeMinutes,
  onMarkDone,
  onSnooze,
  onDismiss,
}) {
  if (!reminders || reminders.length === 0) {
    return null;
  }

  return (
    <section className="reminder-panel" aria-live="polite" aria-label="In-app task reminders">
      <div className="reminder-panel-header">
        <BellRing size={18} />
        <span>
          {reminders.length} {reminders.length === 1 ? 'task reminder needs' : 'task reminders need'} your attention
        </span>
      </div>

      <div className="reminder-list">
        {reminders.map((item) => (
          <div key={item.taskId} className="reminder-item">
            <div className="reminder-item-info">
              <Clock size={18} color="#d97706" />
              <div>
                <div className="reminder-item-title">{item.title}</div>
                <div className="reminder-item-meta">
                  Scheduled for {formatReminderTime(item.reminderTime)} &bull;{' '}
                  {formatOverdueDuration(item.minutesOverdue)}
                </div>
              </div>
            </div>

            <div className="reminder-actions">
              <button
                type="button"
                className="btn btn-success btn-sm"
                onClick={() => onMarkDone(item.taskId)}
              >
                <Check size={14} />
                <span>Mark Done</span>
              </button>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => onSnooze(item.taskId)}
              >
                <span>Snooze {snoozeMinutes}m</span>
              </button>
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => onDismiss(item.taskId)}
                title="Dismiss reminder for today"
                aria-label={`Dismiss reminder for ${item.title}`}
              >
                <X size={16} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
