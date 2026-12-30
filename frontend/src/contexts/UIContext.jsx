import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { AlertTriangle, CheckCircle2, Info, X } from 'lucide-react';

const UIContext = createContext(null);

export const UIProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);
  const [confirmState, setConfirmState] = useState(null);

  const toast = useCallback((message, type = 'success', duration = 3500) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, duration);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const confirm = useCallback((options) => {
    const opts = typeof options === 'string' ? { message: options } : options || {};
    return new Promise((resolve) => {
      setConfirmState({
        title: opts.title || 'Confirmer l’action',
        message: opts.message || 'Voulez-vous continuer ?',
        confirmLabel: opts.confirmLabel || 'Confirmer',
        cancelLabel: opts.cancelLabel || 'Annuler',
        danger: opts.danger ?? true,
        resolve,
      });
    });
  }, []);

  const closeConfirm = useCallback((result) => {
    setConfirmState((current) => {
      current?.resolve(result);
      return null;
    });
  }, []);

  useEffect(() => {
    if (!confirmState) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') closeConfirm(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [confirmState, closeConfirm]);

  return (
    <UIContext.Provider value={{ toast, confirm }}>
      {children}

      {/* Global Toast Stack */}
      <div className="pointer-events-none fixed right-5 top-5 z-[100] flex w-full max-w-sm flex-col gap-2.5">
        {toasts.map((item) => {
          const styles =
            item.type === 'error'
              ? 'border-rose-200 bg-rose-600 text-white'
              : item.type === 'info'
                ? 'border-blue-200 bg-blue-600 text-white'
                : 'border-emerald-200 bg-emerald-600 text-white';
          const Icon = item.type === 'error' ? AlertTriangle : item.type === 'info' ? Info : CheckCircle2;
          return (
            <div
              key={item.id}
              role="status"
              className={`fsb-toast-in pointer-events-auto flex items-start gap-3 rounded-xl border px-4 py-3 text-sm font-medium shadow-lg ${styles}`}
            >
              <Icon size={18} className="mt-0.5 shrink-0" />
              <span className="flex-1 leading-snug">{item.message}</span>
              <button
                type="button"
                onClick={() => dismissToast(item.id)}
                className="rounded p-0.5 opacity-80 transition hover:bg-white/20 hover:opacity-100"
                aria-label="Fermer"
              >
                <X size={14} />
              </button>
            </div>
          );
        })}
      </div>

      {/* Global Confirm Modal */}
      {confirmState && (
        <div
          className="fixed inset-0 z-[110] flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm"
          onClick={() => closeConfirm(false)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="fsb-modal-in w-full max-w-md rounded-lg border border-[#e2e6eb] bg-[#ffffff] p-6 shadow-2xl dark:border-[#2a303a] dark:bg-[#13161b]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start gap-3">
              <div
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-md ${
                  confirmState.danger
                    ? 'bg-rose-50 text-rose-700 dark:bg-rose-500/15 dark:text-rose-400'
                    : 'bg-[#eff4ff] text-[#1d4ed8] dark:bg-[#1d4ed8]/15 dark:text-[#60a5fa]'
                }`}
              >
                <AlertTriangle size={20} />
              </div>
              <div className="flex-1">
                <h3 className="text-base font-semibold text-slate-900 dark:text-[#f3f4f6]">{confirmState.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-[#9ca3af]">{confirmState.message}</p>
              </div>
            </div>
            <div className="mt-6 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => closeConfirm(false)}
                className="rounded-md border border-[#e2e6eb] bg-[#ffffff] px-4 py-2 text-xs font-medium text-[#3e4852] transition hover:bg-[#f6f7f8] dark:border-[#2a303a] dark:bg-[#171b21] dark:text-[#e2e6eb] dark:hover:bg-[#1e232b]"
              >
                {confirmState.cancelLabel}
              </button>
              <button
                type="button"
                onClick={() => closeConfirm(true)}
                className={`rounded-md px-4 py-2 text-xs font-semibold text-white transition ${
                  confirmState.danger
                    ? 'bg-rose-700 hover:bg-rose-800'
                    : 'bg-[#1d4ed8] hover:bg-[#1e40af]'
                }`}
              >
                {confirmState.confirmLabel}
              </button>
            </div>
          </div>
        </div>
      )}
    </UIContext.Provider>
  );
};

export const useUI = () => {
  const ctx = useContext(UIContext);
  if (!ctx) {
    throw new Error('useUI must be used within a UIProvider');
  }
  return ctx;
};
