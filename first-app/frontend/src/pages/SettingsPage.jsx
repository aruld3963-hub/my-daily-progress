import React, { useEffect, useState } from 'react';
import {
  Bell,
  BellOff,
  CheckCircle2,
  Info,
  Save,
  Send,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import { playReminderChime } from '../utils/soundUtils';

export default function SettingsPage({
  settings,
  permission,
  onSaveSettings,
  onRequestPermission,
  onSendTestNotification,
}) {
  const [form, setForm] = useState(
    settings || {
      browserNotificationsEnabled: true,
      inAppRemindersEnabled: true,
      soundEnabled: true,
      reminderCheckIntervalSeconds: 30,
      snoozeDurationMinutes: 15,
      dailyResetReminderEnabled: true,
    }
  );
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (settings) {
      setForm(settings);
    }
  }, [settings]);

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    try {
      await onSaveSettings(form);
    } finally {
      setSaving(false);
    }
  }

  function handleTest() {
    if (permission === 'granted') {
      onSendTestNotification(
        'My Daily Progress — Test Reminder',
        'Awesome! Browser notifications are working properly while this tab is open.',
        'mdp-test-notification'
      );
    } else if (form.soundEnabled) {
      playReminderChime();
    }
  }

  const permissionLabel =
    permission === 'granted'
      ? 'Allowed'
      : permission === 'denied'
      ? 'Blocked in Browser'
      : permission === 'unsupported'
      ? 'Not Supported'
      : 'Not Asked Yet';

  return (
    <div className="settings-grid">
      <section className="card" aria-label="Notification settings">
        <div className="section-header">
          <h2 className="section-title">
            <Bell size={20} color="#4f46e5" />
            <span>Notification &amp; Reminder Settings</span>
          </h2>
        </div>

        <div className="permission-box">
          <div>
            <div style={{ fontWeight: 700, fontSize: '0.94rem' }}>
              Browser Notification Permission
            </div>
            <div className={`permission-status ${permission === 'unsupported' ? 'denied' : permission}`}>
              {permission === 'granted' && <ShieldCheck size={14} />}
              {permission === 'denied' && <ShieldAlert size={14} />}
              {permission === 'default' && <Bell size={14} />}
              {permission === 'unsupported' && <BellOff size={14} />}
              <span>{permissionLabel}</span>
            </div>
            {permission === 'denied' && (
              <p className="form-hint" style={{ marginTop: 6 }}>
                Notifications are blocked. Click the lock/site-info icon in your browser address bar
                to allow notifications for this site.
              </p>
            )}
          </div>

          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {permission === 'default' && (
              <button type="button" className="btn btn-primary btn-sm" onClick={onRequestPermission}>
                <Bell size={14} />
                <span>Request Permission</span>
              </button>
            )}
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={handleTest}
              disabled={permission !== 'granted'}
            >
              <Send size={14} />
              <span>Test Notification</span>
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="toggle-row">
            <div className="toggle-info">
              <h4>Browser Notifications</h4>
              <p>
                Show a desktop/browser alert when a task passes its reminder time (sent only once
                per task per day unless snoozed or rescheduled).
              </p>
            </div>
            <label className="switch">
              <input
                type="checkbox"
                checked={form.browserNotificationsEnabled}
                onChange={(e) =>
                  setForm((f) => ({ ...f, browserNotificationsEnabled: e.target.checked }))
                }
              />
              <span className="switch-slider" />
            </label>
          </div>

          <div className="toggle-row">
            <div className="toggle-info">
              <h4>In-App Reminder Banner</h4>
              <p>Highlight overdue pending tasks at the top of the Today dashboard.</p>
            </div>
            <label className="switch">
              <input
                type="checkbox"
                checked={form.inAppRemindersEnabled}
                onChange={(e) =>
                  setForm((f) => ({ ...f, inAppRemindersEnabled: e.target.checked }))
                }
              />
              <span className="switch-slider" />
            </label>
          </div>

          <div className="toggle-row">
            <div className="toggle-info">
              <h4>Gentle Reminder Sound</h4>
              <p>Play a soft chime when a browser notification triggers.</p>
            </div>
            <label className="switch">
              <input
                type="checkbox"
                checked={form.soundEnabled}
                onChange={(e) => setForm((f) => ({ ...f, soundEnabled: e.target.checked }))}
              />
              <span className="switch-slider" />
            </label>
          </div>

          <div className="form-row" style={{ marginTop: 18 }}>
            <div className="form-group">
              <label className="form-label" htmlFor="check-interval-select">
                Check Frequency
              </label>
              <select
                id="check-interval-select"
                className="form-select"
                value={form.reminderCheckIntervalSeconds}
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
                    reminderCheckIntervalSeconds: Number(e.target.value),
                  }))
                }
              >
                <option value={15}>Every 15 seconds</option>
                <option value={30}>Every 30 seconds (Recommended)</option>
                <option value={60}>Every 1 minute</option>
                <option value={120}>Every 2 minutes</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="snooze-duration-select">
                Default Snooze Duration
              </label>
              <select
                id="snooze-duration-select"
                className="form-select"
                value={form.snoozeDurationMinutes}
                onChange={(e) =>
                  setForm((f) => ({ ...f, snoozeDurationMinutes: Number(e.target.value) }))
                }
              >
                <option value={5}>5 minutes</option>
                <option value={10}>10 minutes</option>
                <option value={15}>15 minutes (Recommended)</option>
                <option value={30}>30 minutes</option>
                <option value={60}>1 hour</option>
              </select>
            </div>
          </div>

          <div style={{ marginTop: 22, display: 'flex', justifyContent: 'flex-end' }}>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              <Save size={16} />
              <span>{saving ? 'Saving...' : 'Save Settings'}</span>
            </button>
          </div>
        </form>
      </section>

      <aside className="card limitation-card" aria-label="Browser notification limitations">
        <h2 className="section-title" style={{ marginBottom: 4 }}>
          <Info size={19} color="#4f46e5" />
          <span>How Reminders Work in Browsers</span>
        </h2>
        <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
          Important limitation to know when using web-based reminders:
        </p>

        <ul className="limitation-list">
          <li>
            <span className="limitation-bullet">1</span>
            <span>
              <strong>While this website is open:</strong> Even if you switch to another tab or
              minimize the browser, reminders are checked automatically and trigger both browser
              notifications and in-app banners.
            </span>
          </li>
          <li>
            <span className="limitation-bullet">2</span>
            <span>
              <strong>When the tab or browser is closed:</strong> Standard websites cannot run
              JavaScript timers in the background. Because of browser security and battery rules,
              scheduled reminders will <strong>not</strong> pop up while the tab is completely
              closed.
            </span>
          </li>
          <li>
            <span className="limitation-bullet">3</span>
            <span>
              <strong>No repeated spam:</strong> Each reminder is marked as sent in MySQL (and in{' '}
              <code>localStorage</code>) so refreshing the page will not send duplicate alerts for
              the same task. Editing the reminder time or clicking <em>Snooze</em> resets it once.
            </span>
          </li>
          <li>
            <span className="limitation-bullet">4</span>
            <span>
              <strong>Catch-up when you reopen:</strong> Any task whose reminder time already passed
              while you were away will immediately appear in the Pending &amp; In-App Reminder
              section as soon as you reopen the site.
            </span>
          </li>
          <li>
            <span className="limitation-bullet">5</span>
            <span>
              <strong>Want closed-browser alerts later?</strong> That requires Web Push with a
              Service Worker + HTTPS + a backend push scheduler (or a desktop/mobile wrapper app).
            </span>
          </li>
        </ul>

        <div
          style={{
            marginTop: 18,
            padding: '12px 14px',
            background: '#ecfdf5',
            border: '1px solid #a7f3d0',
            borderRadius: '10px',
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            fontSize: '0.82rem',
            color: '#065f46',
          }}
        >
          <CheckCircle2 size={16} style={{ flexShrink: 0 }} />
          <span>Tip: Pin this browser tab so your daily reminders stay active all day!</span>
        </div>
      </aside>
    </div>
  );
}
