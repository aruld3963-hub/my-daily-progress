import React from 'react';
import { AlertTriangle, X } from 'lucide-react';

export default function ConfirmDeleteModal({ task, deleting, onCancel, onConfirm }) {
  if (!task) return null;

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="delete-modal-title">
      <div className="modal" style={{ maxWidth: 420 }}>
        <div className="modal-header">
          <h2 id="delete-modal-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <AlertTriangle size={20} color="#dc2626" />
            <span>Delete Task</span>
          </h2>
          <button type="button" className="btn-ghost" onClick={onCancel} aria-label="Close modal">
            <X size={20} />
          </button>
        </div>

        <div className="modal-body">
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.93rem' }}>
            Are you sure you want to delete <strong>&ldquo;{task.title}&rdquo;</strong> from your
            daily tracker?
          </p>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.82rem' }}>
            Past history records from previous days will remain safely preserved in MySQL.
          </p>
        </div>

        <div className="modal-footer">
          <button type="button" className="btn btn-secondary" onClick={onCancel} disabled={deleting}>
            Cancel
          </button>
          <button type="button" className="btn btn-danger" onClick={onConfirm} disabled={deleting}>
            {deleting ? 'Deleting...' : 'Delete Task'}
          </button>
        </div>
      </div>
    </div>
  );
}
