import React from 'react';
import { AlertCircle, Bell, CheckCircle2, Info } from 'lucide-react';

export default function ToastContainer({ toasts }) {
  if (!toasts || toasts.length === 0) return null;

  return (
    <div className="toast-container" aria-live="polite">
      {toasts.map((toast) => (
        <div key={toast.id} className={`toast ${toast.type || 'info'}`}>
          {toast.type === 'success' && <CheckCircle2 size={17} />}
          {toast.type === 'error' && <AlertCircle size={17} />}
          {toast.type === 'warning' && <Bell size={17} />}
          {(!toast.type || toast.type === 'info') && <Info size={17} />}
          <span>{toast.message}</span>
        </div>
      ))}
    </div>
  );
}
