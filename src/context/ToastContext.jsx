import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { ToastContainer } from '../components/common/Toast';

const ToastContext = createContext(null);

function createToastId() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random()}`;
}

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const timerMapRef = useRef(new Map());

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
    const timerId = timerMapRef.current.get(id);
    if (timerId) {
      clearTimeout(timerId);
      timerMapRef.current.delete(id);
    }
  }, []);

  const showToast = useCallback((message, type = 'success') => {
    const id = createToastId();
    setToasts((prev) => [...prev, { id, message, type }]);

    const timerId = setTimeout(() => {
      removeToast(id);
    }, 3500);
    timerMapRef.current.set(id, timerId);
  }, [removeToast]);

  useEffect(() => {
    const timers = timerMapRef.current;
    return () => {
      timers.forEach((timerId) => clearTimeout(timerId));
      timers.clear();
    };
  }, []);

  const value = useMemo(() => ({ showToast }), [showToast]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <ToastContainer toasts={toasts} onDismiss={removeToast} />
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used inside ToastProvider');
  }
  return context;
}
