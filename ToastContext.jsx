import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, Info, TriangleAlert, X, XCircle } from 'lucide-react';
import { createContext, useContext, useEffect, useState } from 'react';

const ToastContext = createContext(null);

const toneMap = {
  success: {
    icon: CheckCircle2,
    className: 'border-emerald-200 bg-emerald-50 text-emerald-900',
  },
  error: {
    icon: XCircle,
    className: 'border-rose-200 bg-rose-50 text-rose-900',
  },
  warning: {
    icon: TriangleAlert,
    className: 'border-amber-200 bg-amber-50 text-amber-900',
  },
  info: {
    icon: Info,
    className: 'border-brand-200 bg-brand-50 text-brand-900',
  },
};

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  useEffect(() => {
    if (!toasts.length) return undefined;

    const timer = window.setTimeout(() => {
      setToasts((current) => current.slice(1));
    }, 3600);

    return () => window.clearTimeout(timer);
  }, [toasts]);

  function notify({ title, message, type = 'info' }) {
    setToasts((current) => [
      ...current,
      {
        id: window.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random()}`,
        title,
        message,
        type,
      },
    ]);
  }

  function removeToast(id) {
    setToasts((current) => current.filter((toast) => toast.id !== id));
  }

  return (
    <ToastContext.Provider value={{ notify, removeToast }}>
      {children}
      <div className="pointer-events-none fixed right-4 top-4 z-[120] flex w-full max-w-sm flex-col gap-3">
        <AnimatePresence>
          {toasts.map((toast) => {
            const tone = toneMap[toast.type] ?? toneMap.info;
            const Icon = tone.icon;

            return (
              <motion.div
                key={toast.id}
                initial={{ opacity: 0, x: 20, scale: 0.96 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                exit={{ opacity: 0, x: 14, scale: 0.98 }}
                className={`pointer-events-auto rounded-3xl border px-4 py-4 shadow-[0_20px_50px_rgba(15,23,42,0.12)] ${tone.className}`}
              >
                <div className="flex items-start gap-3">
                  <span className="mt-0.5 rounded-2xl bg-white/70 p-2">
                    <Icon className="h-4 w-4" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold">{toast.title}</p>
                    {toast.message ? (
                      <p className="mt-1 text-sm leading-6 text-current/80">{toast.message}</p>
                    ) : null}
                  </div>
                  <button
                    type="button"
                    className="rounded-full p-1 text-current/70 transition hover:bg-white/60"
                    onClick={() => removeToast(toast.id)}
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);

  if (!context) {
    throw new Error('useToast must be used within ToastProvider');
  }

  return context;
}
