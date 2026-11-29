import { createContext, useCallback, useContext, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CircleAlert, CircleCheck, Info, X } from "lucide-react";

type Tone = "success" | "info" | "error";
type Toast = { id: number; title: string; description?: string; tone: Tone };
type Push = (toast: { title: string; description?: string; tone?: Tone }) => void;

const ToastContext = createContext<Push>(() => {});

const icons = { success: CircleCheck, info: Info, error: CircleAlert };
const iconTone = { success: "text-emerald-500", info: "text-brand-text", error: "text-rose-500" };

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const dismiss = useCallback((id: number) => setToasts((list) => list.filter((toast) => toast.id !== id)), []);

  const push = useCallback<Push>(
    ({ tone = "success", ...toast }) => {
      const id = Date.now() + Math.random();
      setToasts((list) => [...list.slice(-3), { ...toast, tone, id }]);
      window.setTimeout(() => dismiss(id), 4500);
    },
    [dismiss],
  );

  return (
    <ToastContext.Provider value={push}>
      {children}
      <div className="pointer-events-none fixed right-4 top-20 z-[95] flex w-[min(92vw,380px)] flex-col gap-2" aria-live="polite">
        <AnimatePresence initial={false}>
          {toasts.map((toast) => {
            const Icon = icons[toast.tone];
            return (
              <motion.div
                key={toast.id}
                layout
                initial={{ opacity: 0, y: -16, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, x: 60, scale: 0.95 }}
                transition={{ type: "spring", stiffness: 380, damping: 30 }}
                className="pointer-events-auto flex items-start gap-3 rounded-2xl border border-line bg-surface/95 p-4 shadow-[0_24px_60px_-24px_var(--shadow)] backdrop-blur-xl"
              >
                <Icon size={19} className={`mt-0.5 shrink-0 ${iconTone[toast.tone]}`} />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-ink">{toast.title}</p>
                  {toast.description && <p className="mt-0.5 text-xs leading-5 text-muted">{toast.description}</p>}
                </div>
                <button onClick={() => dismiss(toast.id)} aria-label="Dismiss" className="text-faint transition hover:text-ink">
                  <X size={15} />
                </button>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}

export const useToast = () => useContext(ToastContext);
