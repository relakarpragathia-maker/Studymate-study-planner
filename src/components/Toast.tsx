import React from 'react';
import { AlertCircle, CheckCircle2, X } from 'lucide-react';

export interface ToastMessage {
  id: number;
  type: 'success' | 'error';
  message: string;
}

interface ToastProps {
  toast: ToastMessage | null;
  onDismiss: () => void;
}

export const Toast: React.FC<ToastProps> = ({ toast, onDismiss }) => {
  if (!toast) return null;

  const isError = toast.type === 'error';

  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed bottom-5 right-5 z-50 flex max-w-sm items-center gap-3 rounded-xl border px-4 py-3 shadow-lg transition-all duration-150 ${
        isError
          ? 'border-[#FECACA] bg-[#FEF2F2] text-[#991B1B]'
          : 'border-[#DDD6FE] bg-white text-[#1E1B3A]'
      }`}
    >
      {isError ? (
        <AlertCircle className="h-4 w-4 shrink-0 text-[#DC2626]" />
      ) : (
        <CheckCircle2 className="h-4 w-4 shrink-0 text-[#6D28D9]" />
      )}
      <p className="text-sm font-medium">{toast.message}</p>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss notification"
        className="ml-1 rounded p-1 text-[#6B6687] hover:bg-[#F3F1FA] hover:text-[#1E1B3A]"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  );
};
