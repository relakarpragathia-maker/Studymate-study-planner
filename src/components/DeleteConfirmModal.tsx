import React, { useEffect } from 'react';
import { Trash2, X } from 'lucide-react';
import { StudyTask } from '../types/task';

interface DeleteConfirmModalProps {
  task: StudyTask | null;
  onCancel: () => void;
  onConfirm: () => void;
}

export const DeleteConfirmModal: React.FC<DeleteConfirmModalProps> = ({
  task,
  onCancel,
  onConfirm,
}) => {
  useEffect(() => {
    if (!task) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onCancel();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [task, onCancel]);

  if (!task) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-modal-title"
    >
      <div
        className="fixed inset-0 bg-[#1E1B3A]/35 backdrop-blur-[2px]"
        onClick={onCancel}
      />

      <div className="relative z-10 w-full max-w-md rounded-2xl border border-[#E6E4F0] bg-white p-6 shadow-xl">
        <div className="flex items-start justify-between gap-4">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FEE2E2] text-[#B91C1C]">
            <Trash2 className="h-5 w-5" />
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Close confirmation dialog"
            className="rounded-lg p-1.5 text-[#6B6687] hover:bg-[#F3F1FA] hover:text-[#1E1B3A]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <h2
          id="delete-modal-title"
          className="mt-4 font-display text-lg font-semibold text-[#1E1B3A]"
        >
          Delete this task?
        </h2>
        <p className="mt-1.5 text-sm leading-relaxed text-[#524E6E]">
          You are about to permanently remove{' '}
          <span className="font-medium text-[#1E1B3A]">“{task.title}”</span>{' '}
          from your study planner. This action cannot be undone.
        </p>

        <div className="mt-6 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-lg border border-[#DCD8EB] bg-white px-4 py-2 text-sm font-medium text-[#524E6E] hover:bg-[#F4F2FA] hover:text-[#1E1B3A] transition-colors whitespace-nowrap"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="rounded-lg bg-[#DC2626] px-4 py-2 text-sm font-medium text-white hover:bg-[#B91C1C] transition-colors whitespace-nowrap"
          >
            Delete Task
          </button>
        </div>
      </div>
    </div>
  );
};
