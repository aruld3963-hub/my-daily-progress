import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { toTimeInputValue } from '../utils/dateUtils';

const CATEGORIES = [
  'Language',
  'Coding',
  'Backend',
  'Frontend',
  'Project',
  'Skill',
  'Health',
  'Reading',
  'General',
];

export default function TaskModal({ isOpen, editingTask, onClose, onSave }) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('General');
  const [reminderTime, setReminderTime] = useState('');
  const [reminderEnabled, setReminderEnabled] = useState(true);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    if (editingTask) {
      setTitle(editingTask.title || '');
      setDescription(editingTask.description || '');
      setCategory(editingTask.category || 'General');
      setReminderTime(toTimeInputValue(editingTask.reminderTime));
      setReminderEnabled(Boolean(editingTask.reminderEnabled && editingTask.reminderTime));
    } else {
      setTitle('');
      setDescription('');
      setCategory('Coding');
      setReminderTime('09:00');
      setReminderEnabled(true);
    }
    setError('');
  }, [isOpen, editingTask]);

  if (!isOpen) return null;

  async function handleSubmit(e) {
    e.preventDefault();
    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      setError('Please enter a task title.');
      return;
    }

    setSaving(true);
    setError('');
    try {
      await onSave({
        title: trimmedTitle,
        description: description.trim() || null,
        category,
        reminderTime: reminderTime ? `${reminderTime}:00` : null,
        reminderEnabled: Boolean(reminderTime && reminderEnabled),
      });
      onClose();
    } catch (err) {
      setError(err.message || 'Could not save task. Please try again.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="task-modal-title">
      <div className="modal">
        <div className="modal-header">
          <h2 id="task-modal-title">{editingTask ? 'Edit Daily Task' : 'Add New Daily Task'}</h2>
          <button type="button" className="btn-ghost" onClick={onClose} aria-label="Close modal">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            {error && (
              <div className="alert-banner error" style={{ marginBottom: 0 }}>
                <span>{error}</span>
              </div>
            )}

            <div className="form-group">
              <label className="form-label" htmlFor="task-title-input">
                Task Title *
              </label>
              <input
                id="task-title-input"
                type="text"
                className="form-input"
                placeholder="e.g., System Design Reading"
                maxLength={120}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                autoFocus
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="task-desc-input">
                Short Description (optional)
              </label>
              <textarea
                id="task-desc-input"
                className="form-textarea"
                placeholder="Add a clear goal so you know when it's done..."
                maxLength={500}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label" htmlFor="task-cat-select">
                  Category
                </label>
                <select
                  id="task-cat-select"
                  className="form-select"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="task-time-input">
                  Daily Reminder Time
                </label>
                <input
                  id="task-time-input"
                  type="time"
                  className="form-input"
                  value={reminderTime}
                  onChange={(e) => setReminderTime(e.target.value)}
                />
              </div>
            </div>

            <div className="toggle-row" style={{ paddingBottom: 0, borderBottom: 'none' }}>
              <div className="toggle-info">
                <h4>Enable reminder for this task</h4>
                <p>Get notified if this task is still incomplete at the scheduled time.</p>
              </div>
              <label className="switch">
                <input
                  type="checkbox"
                  checked={reminderEnabled && Boolean(reminderTime)}
                  disabled={!reminderTime}
                  onChange={(e) => setReminderEnabled(e.target.checked)}
                />
                <span className="switch-slider" />
              </label>
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose} disabled={saving}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Saving...' : editingTask ? 'Save Changes' : 'Create Task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
