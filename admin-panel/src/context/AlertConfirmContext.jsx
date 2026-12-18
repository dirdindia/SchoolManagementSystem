import React, { createContext, useCallback, useContext, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, AlertTriangle, XCircle, Info, X } from 'lucide-react';

const AlertConfirmContext = createContext(null);

const alertStyles = {
  success: {
    wrap: 'bg-[#0F2A26] border-teal-500/40 text-white',
    icon: CheckCircle2,
    iconColor: 'text-teal-300'
  },
  error: {
    wrap: 'bg-rose-950 border-rose-500/40 text-white',
    icon: XCircle,
    iconColor: 'text-rose-300'
  },
  warning: {
    wrap: 'bg-amber-950 border-amber-500/40 text-white',
    icon: AlertTriangle,
    iconColor: 'text-amber-300'
  },
  info: {
    wrap: 'bg-stone-900 border-stone-700 text-white',
    icon: Info,
    iconColor: 'text-sky-300'
  }
};

export function AlertConfirmProvider({ children }) {
  const [alerts, setAlerts] = useState([]);
  const [confirmDialog, setConfirmDialog] = useState(null);

  const dismissAlert = useCallback((id) => {
    setAlerts(prev => prev.filter(a => a.id !== id));
  }, []);

  const showAlert = useCallback((input, defaultType = 'success') => {
    const config = typeof input === 'string'
      ? { title: '', message: input, type: defaultType }
      : { title: input.title || '', message: input.message || '', type: input.type || defaultType };

    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setAlerts(prev => [...prev.slice(-2), { id, ...config }]);
    setTimeout(() => {
      setAlerts(prev => prev.filter(a => a.id !== id));
    }, 3800);
  }, []);

  // Backward-compatible toast helper
  const showToast = useCallback((msg, type = 'success') => {
    showAlert(msg, type);
  }, [showAlert]);

  const confirmAction = useCallback(({
    title = 'Confirm Action',
    message = 'Are you sure you want to proceed?',
    confirmText = 'Confirm',
    cancelText = 'Cancel',
    variant = 'primary' // 'primary' | 'danger' | 'warning'
  }) => {
    return new Promise((resolve) => {
      setConfirmDialog({
        title,
        message,
        confirmText,
        cancelText,
        variant,
        resolve
      });
    });
  }, []);

  const handleConfirmChoice = (choice) => {
    if (confirmDialog?.resolve) {
      confirmDialog.resolve(choice);
    }
    setConfirmDialog(null);
  };

  return (
    <AlertConfirmContext.Provider value={{ showAlert, showToast, confirmAction }}>
      {children}

      {/* Stacked Non-Blocking Custom Alert Banners */}
      <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-2 max-w-md w-[calc(100vw-2rem)] sm:w-auto pointer-events-none">
        <AnimatePresence>
          {alerts.map((al) => {
            const style = alertStyles[al.type] || alertStyles.info;
            const Icon = style.icon;
            return (
              <motion.div
                key={al.id}
                initial={{ opacity: 0, y: 18, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.95 }}
                className={`pointer-events-auto px-4 py-3 rounded-2xl border shadow-2xl flex items-start gap-3 ${style.wrap}`}
              >
                <Icon className={`w-4 h-4 shrink-0 mt-0.5 ${style.iconColor}`} />
                <div className="text-xs sm:text-[13px] font-medium leading-snug flex-1">
                  {al.title && <strong className="block font-bold mb-0.5">{al.title}</strong>}
                  <span>{al.message}</span>
                </div>
                <button
                  onClick={() => dismissAlert(al.id)}
                  className="p-0.5 rounded-lg text-white/60 hover:text-white shrink-0"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      {/* Custom Promise-Based Confirm Modal */}
      <AnimatePresence>
        {confirmDialog && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => handleConfirmChoice(false)}
              className="fixed inset-0 bg-stone-950/45 backdrop-blur-xs"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 12 }}
              className="relative z-10 w-full max-w-md bg-white rounded-3xl border border-stone-200 shadow-2xl p-6 space-y-4"
            >
              <div className="flex items-start gap-3">
                <div className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 ${
                  confirmDialog.variant === 'danger'
                    ? 'bg-rose-50 text-rose-600 border border-rose-200'
                    : confirmDialog.variant === 'warning'
                      ? 'bg-orange-50 text-orange-600 border border-orange-200'
                      : 'bg-teal-50 text-teal-700 border border-teal-200'
                }`}>
                  <AlertTriangle className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-display font-extrabold text-stone-900">
                    {confirmDialog.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-stone-600 mt-1 leading-relaxed">
                    {confirmDialog.message}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-stone-100">
                <button
                  onClick={() => handleConfirmChoice(false)}
                  className="px-4 py-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-semibold transition-colors"
                >
                  {confirmDialog.cancelText}
                </button>
                <button
                  onClick={() => handleConfirmChoice(true)}
                  className={`px-5 py-2 rounded-xl text-white text-xs font-bold shadow-sm transition-colors ${
                    confirmDialog.variant === 'danger'
                      ? 'bg-rose-600 hover:bg-rose-700'
                      : confirmDialog.variant === 'warning'
                        ? 'bg-orange-600 hover:bg-orange-700'
                        : 'bg-[#0F2A26] hover:bg-[#163B36]'
                  }`}
                >
                  {confirmDialog.confirmText}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </AlertConfirmContext.Provider>
  );
}

export function useAlertConfirm() {
  const ctx = useContext(AlertConfirmContext);
  if (!ctx) {
    throw new Error('useAlertConfirm must be used within AlertConfirmProvider');
  }
  return ctx;
}
