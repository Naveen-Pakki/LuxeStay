import React from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export function ToastContainer() {
  const { toasts, dismissToast } = useApp();

  if (!toasts.length) return null;

  return (
    <div className="toast-container" aria-live="polite">
      {toasts.map((toast) => (
        <div key={toast.id} className={`toast toast--${toast.type}`}>
          {toast.type === 'success' && <CheckCircle2 size={18} color="#3db37c" />}
          {toast.type === 'error' && <AlertCircle size={18} color="#e0616b" />}
          {toast.type === 'info' && <Info size={18} color="#d4bc8e" />}
          <span style={{ flex: 1 }}>{toast.message}</span>
          <button
            type="button"
            onClick={() => dismissToast(toast.id)}
            aria-label="Dismiss notification"
            style={{
              background: 'transparent',
              border: 'none',
              color: 'rgba(255,255,255,0.65)',
              display: 'inline-flex',
            }}
          >
            <X size={15} />
          </button>
        </div>
      ))}
    </div>
  );
}
