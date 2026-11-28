import React, { createContext, useCallback, useContext, useState } from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

export type ToastVariant = 'success' | 'error' | 'info';

interface ToastItem {
  id: string;
  title: string;
  description?: string;
  variant: ToastVariant;
}

interface ToastContextValue {
  toast: (opts: Omit<ToastItem, 'id'>) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);

  const dismiss = useCallback((id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const toast = useCallback(
    (opts: Omit<ToastItem, 'id'>) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setItems((prev) => [...prev, { ...opts, id }]);
      window.setTimeout(() => dismiss(id), 4500);
    },
    [dismiss]
  );

  return (
    <ToastContext.Provider value={{ toast }}>
      {children}
      <div
        aria-live="polite"
        className="fixed bottom-20 right-4 z-50 flex w-full max-w-sm flex-col gap-2 md:bottom-6"
      >
        {items.map((item) => (
          <div
            key={item.id}
            role="status"
            className="flex items-start gap-3 rounded-2xl border border-[#30303A]/80 bg-[#16161B] p-3.5 text-[#F7F4F5] shadow-floating"
          >
            {item.variant === 'success' && <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#6EE7B7]" />}
            {item.variant === 'error' && <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-[#F43F70]" />}
            {item.variant === 'info' && <Info className="mt-0.5 h-5 w-5 shrink-0 text-[#FF7996]" />}
            <div className="min-w-0 flex-1">
              <p className="font-heading text-sm font-semibold text-[#F7F4F5]">{item.title}</p>
              {item.description && (
                <p className="mt-0.5 text-xs leading-relaxed text-[#8E8E9B]">{item.description}</p>
              )}
            </div>
            <button
              type="button"
              onClick={() => dismiss(item.id)}
              aria-label="Close notification"
              className="rounded-full p-1 text-[#8E8E9B] hover:bg-[#1C1C22] hover:text-[#F7F4F5]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used inside ToastProvider');
  return ctx;
}
