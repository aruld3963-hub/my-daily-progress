import React, { useEffect, useState } from 'react';
import { Bell, BellOff, Save, Send, ShieldAlert, ShieldCheck } from 'lucide-react';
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
        'My Daily Progress',
        'Test notification',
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
      ? 'Blocked'
      : permission === 'unsupported'
      ? 'Unsupported'
      : 'Not Allowed';

  return (
    <div style={{ maxWidth: 680, margin: '0 auto' }}>
      <section className="card" aria-label="Reminder settings">
        <div className="section-header">
          <h2 className="section-title">
            <Bell size={20} color="#4f46e5" />
            <span>Reminder Settings</span>
          </h2>
          <span className="form-hint">Works while tab is open</span>
        </div>

        <div className="permission-box">
          <div>
            <div style={{ fontWeight: 700, fontSize: '0.94rem' }}>Browser Notifications</div>
            <div
              className={`permission-status ${
                permission === 'unsupported' ? 'denied' : permission
              }`}
            >
              {permission === 'granted' && <ShieldCheck size={14} />}
              {permission === 'denied' && <ShieldAlert size={14} />}
              {permission === 'default' && <Bell size={14} />}
              {permission === 'unsupported' && <BellOff size={14} />}
              <span>{permissionLabel}</span>
            </div>
          </div>

          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {permission === 'default' && (
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={onRequestPermission}
              >
                <Bell size={14} />
                <span>Allow</span>
              </button>
            )}
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={handleTest}
              disabled={permission !== 'granted'}
            >
              <Send size={14} />
              <span>Test</span>
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="toggle-row">
            <div className="toggle-info">
              <h4>Browser Notifications</h4>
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
              <h4>In-App Reminders</h4>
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
              <h4>Sound</h4>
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
                Check Interval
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
                <option value={15}>15 seconds</option>
                <option value={30}>30 seconds</option>
                <option value={60}>1 minute</option>
                <option value={120}>2 minutes</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="snooze-duration-select">
                Snooze Duration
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
                <option value={15}>15 minutes</option>
                <option value={30}>30 minutes</option>
                <option value={60}>1 hour</option>
              </select>
            </div>
          </div>

          <div style={{ marginTop: 22, display: 'flex', justifyContent: 'flex-end' }}>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              <Save size={16} />
              <span>{saving ? 'Saving...' : 'Save'}</span>
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
