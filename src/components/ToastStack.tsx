import React from 'react';
import { Bell, CheckCircle2, AlertTriangle, Sparkles, Info, X, Trash2 } from 'lucide-react';
import { Modal } from './ui/Modal';
import {
  ToastCategory,
  ToastItem,
  ToastLogEntry,
  MAX_VISIBLE_TOASTS,
  inferToastCategory,
  enqueueToast,
} from '../utils/toastQueue';

export { MAX_VISIBLE_TOASTS, inferToastCategory, enqueueToast };
export type { ToastCategory, ToastItem, ToastLogEntry };

const CATEGORY_STYLES: Record<ToastCategory, { border: string; bg: string; icon: React.ReactNode }> = {
  info: {
    border: 'border-sky-500/40',
    bg: 'bg-slate-900/95 text-slate-100',
    icon: <Info className="w-4 h-4 text-sky-400 shrink-0" />,
  },
  success: {
    border: 'border-emerald-500/50',
    bg: 'bg-slate-900/95 text-emerald-100',
    icon: <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />,
  },
  warning: {
    border: 'border-amber-500/50',
    bg: 'bg-slate-900/95 text-amber-100',
    icon: <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />,
  },
  danger: {
    border: 'border-rose-500/50',
    bg: 'bg-slate-900/95 text-rose-100',
    icon: <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />,
  },
  loot: {
    border: 'border-amber-400/60',
    bg: 'bg-slate-900/95 text-amber-50',
    icon: <Sparkles className="w-4 h-4 text-amber-300 shrink-0" />,
  },
};

export interface ToastStackProps {
  toasts: ToastItem[];
  onDismiss: (id: string) => void;
}

export const ToastStack: React.FC<ToastStackProps> = ({ toasts, onDismiss }) => {
  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      aria-label="Thông báo hệ thống"
      className="fixed top-16 right-3 sm:right-5 z-[60] flex flex-col gap-2 w-[calc(100vw-24px)] max-w-sm pointer-events-none"
    >
      {toasts.map((toast) => {
        const style = CATEGORY_STYLES[toast.category];
        return (
          <div
            key={toast.id}
            className={`pointer-events-auto flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl border ${style.border} ${style.bg} backdrop-blur-md shadow-xl animate-fade-in`}
          >
            {style.icon}
            <p className="flex-1 text-caption sm:text-body font-medium leading-snug break-words">
              {toast.message}
              {toast.count > 1 && (
                <span className="ml-1.5 font-mono font-bold text-amber-300">×{toast.count}</span>
              )}
            </p>
            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              aria-label="Đóng thông báo"
              className="inline-flex items-center justify-center min-w-[32px] min-h-[32px] rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors shrink-0"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
};

export interface ToastHistoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  logs: ToastLogEntry[];
  onClear: () => void;
}

export const ToastHistoryModal: React.FC<ToastHistoryModalProps> = ({
  isOpen,
  onClose,
  logs,
  onClear,
}) => {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      size="md"
      title={
        <span className="flex items-center gap-2">
          <Bell className="w-5 h-5 text-amber-400" />
          Nhật Ký Thông Báo
        </span>
      }
      headerRight={
        logs.length > 0 ? (
          <button
            type="button"
            onClick={onClear}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-caption font-semibold text-slate-300 hover:text-white border border-slate-700 transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Xóa
          </button>
        ) : undefined
      }
    >
      <div className="p-4 space-y-2.5">
        {logs.length === 0 ? (
          <div className="py-10 text-center text-body text-slate-400">
            Chưa có thông báo nào được ghi lại.
          </div>
        ) : (
          logs.map((entry) => {
            const style = CATEGORY_STYLES[entry.category];
            const timeText = new Date(entry.createdAt).toLocaleTimeString('vi-VN', {
              hour: '2-digit',
              minute: '2-digit',
              second: '2-digit',
            });
            return (
              <div
                key={entry.id}
                className={`flex items-start gap-2.5 p-3 rounded-xl border ${style.border} bg-slate-950/70`}
              >
                <div className="mt-0.5">{style.icon}</div>
                <div className="flex-1 min-w-0">
                  <p className="text-body text-slate-200 leading-snug break-words">{entry.message}</p>
                  <p className="text-caption text-slate-400 mt-1 font-mono tabular-nums">{timeText}</p>
                </div>
              </div>
            );
          })
        )}
      </div>
    </Modal>
  );
};
