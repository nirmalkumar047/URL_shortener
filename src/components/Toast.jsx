// src/components/Toast.jsx
import { useState, useCallback, useEffect } from 'react';

let _addToast = null;

export function useToast() {
  const show = useCallback((message, type = 'success') => {
    if (_addToast) _addToast({ message, type, id: Date.now() });
  }, []);
  return { show };
}

export function ToastContainer() {
  const [toasts, setToasts] = useState([]);

  useEffect(() => {
    _addToast = (toast) => {
      setToasts((prev) => [...prev, toast]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== toast.id));
      }, 3000);
    };
    return () => { _addToast = null; };
  }, []);

  const icons = { success: '✓', error: '✕', info: 'ℹ' };

  return (
    <div className="toast-wrap">
      {toasts.map((t) => (
        <div key={t.id} className={`toast toast-${t.type}`}>
          <span style={{
            color: t.type === 'success' ? 'var(--success)' : t.type === 'error' ? 'var(--danger)' : 'var(--cyan)',
            fontWeight: 600, fontSize: 14,
          }}>
            {icons[t.type] || icons.info}
          </span>
          {t.message}
        </div>
      ))}
    </div>
  );
}
