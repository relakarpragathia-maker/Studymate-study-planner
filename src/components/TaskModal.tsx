import React, { useEffect, useRef, useState } from 'react';
import { AlertCircle, X } from 'lucide-react';
import {
  PRIORITIES,
  Priority,
  SUBJECTS,
  StudyTask,
  Subject,
  TaskFormValues,
  TaskStatus,
} from '../types/task';
import { getLocalDateString } from '../utils/storage';

interface TaskModalProps {
  isOpen: boolean;
  editingTask: StudyTask | null;
  defaultSubject?: Subject;
  onClose: () => void;
  onSave: (values: TaskFormValues) => void;
}

export const TaskModal: React.FC<TaskModalProps> = ({
  isOpen,
  editingTask,
  defaultSubject = 'Mathematics',
  onClose,
  onSave,
}) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [subject, setSubject] = useState<Subject>(defaultSubject);
  const [dueDate, setDueDate] = useState(getLocalDateString(1));
  const [priority, setPriority] = useState<Priority>('Medium');
  const [status, setStatus] = useState<TaskStatus>('pending');
  const [errors, setErrors] = useState<{ title?: string; dueDate?: string }>(
    {}
  );

  const titleInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isOpen) return;

    if (editingTask) {
      setTitle(editingTask.title);
      setDescription(editingTask.description);
      setSubject(editingTask.subject);
      setDueDate(editingTask.dueDate);
      setPriority(editingTask.priority);
      setStatus(editingTask.status);
    } else {
      setTitle('');
      setDescription('');
      setSubject(defaultSubject);
      setDueDate(getLocalDateString(1));
      setPriority('Medium');
      setStatus('pending');
    }
    setErrors({});

    const timer = window.setTimeout(() => {
      titleInputRef.current?.focus();
    }, 30);

    return () => window.clearTimeout(timer);
  }, [isOpen, editingTask, defaultSubject]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const trimmedTitle = title.trim();
    const nextErrors: { title?: string; dueDate?: string } = {};

    if (!trimmedTitle) {
      nextErrors.title = 'Please enter a task title before saving.';
    } else if (trimmedTitle.length > 120) {
      nextErrors.title = 'Task title must be 120 characters or fewer.';
    }

    if (!dueDate) {
      nextErrors.dueDate = 'Please select a due date.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      if (nextErrors.title) {
        titleInputRef.current?.focus();
      }
      return;
    }

    onSave({
      title: trimmedTitle,
      description: description.trim(),
      subject,
      dueDate,
      priority,
      status,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="task-modal-title"
    >
      <div
        className="fixed inset-0 bg-[#1E1B3A]/35 backdrop-blur-[2px]"
        onClick={onClose}
      />

      <div className="relative z-10 w-full max-w-lg rounded-2xl border border-[#E6E4F0] bg-white shadow-xl overflow-hidden">
        <div className="flex items-center justify-between border-b border-[#ECEAF4] px-6 py-4">
          <div>
            <h2
              id="task-modal-title"
              className="font-display text-lg font-semibold text-[#1E1B3A]"
            >
              {editingTask ? 'Edit Study Task' : 'Add New Study Task'}
            </h2>
            <p className="text-xs text-[#6B6687]">
              {editingTask
                ? 'Update task details, deadline, or completion status.'
                : 'Fill in the details below to add a task to your planner.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-2 text-[#6B6687] hover:bg-[#F3F1FA] hover:text-[#1E1B3A] transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="p-6 space-y-4">
          {/* Title */}
          <div>
            <label
              htmlFor="task-title"
              className="block text-sm font-medium text-[#1E1B3A]"
            >
              Task Title <span className="text-[#B91C1C]">*</span>
            </label>
            <input
              ref={titleInputRef}
              id="task-title"
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (errors.title) {
                  setErrors((prev) => ({ ...prev, title: undefined }));
                }
              }}
              placeholder="e.g., Calculus III Vector Fields Homework"
              aria-invalid={Boolean(errors.title)}
              aria-describedby={errors.title ? 'task-title-error' : undefined}
              className={`mt-1.5 w-full rounded-lg border px-3.5 py-2.5 text-sm text-[#1E1B3A] placeholder:text-[#8883A3] focus:outline-none focus:ring-2 transition-colors ${
                errors.title
                  ? 'border-[#DC2626] bg-[#FEF2F2] focus:border-[#DC2626] focus:ring-[#FECACA]'
                  : 'border-[#DCD8EB] bg-[#FAF9FE] focus:border-[#6D28D9] focus:bg-white focus:ring-[#DDD6FE]'
              }`}
            />
            {errors.title && (
              <p
                id="task-title-error"
                role="alert"
                className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-[#B91C1C]"
              >
                <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                <span>{errors.title}</span>
              </p>
            )}
          </div>

          {/* Description */}
          <div>
            <label
              htmlFor="task-description"
              className="block text-sm font-medium text-[#1E1B3A]"
            >
              Description
            </label>
            <textarea
              id="task-description"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Add notes, chapters to review, or submission instructions..."
              className="mt-1.5 w-full rounded-lg border border-[#DCD8EB] bg-[#FAF9FE] px-3.5 py-2.5 text-sm text-[#1E1B3A] placeholder:text-[#8883A3] focus:border-[#6D28D9] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#DDD6FE] transition-colors resize-none"
            />
          </div>

          {/* Subject & Due Date */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="task-subject"
                className="block text-sm font-medium text-[#1E1B3A]"
              >
                Subject
              </label>
              <select
                id="task-subject"
                value={subject}
                onChange={(e) => setSubject(e.target.value as Subject)}
                className="mt-1.5 w-full rounded-lg border border-[#DCD8EB] bg-[#FAF9FE] px-3.5 py-2.5 text-sm text-[#1E1B3A] focus:border-[#6D28D9] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#DDD6FE]"
              >
                {SUBJECTS.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="task-due-date"
                className="block text-sm font-medium text-[#1E1B3A]"
              >
                Due Date <span className="text-[#B91C1C]">*</span>
              </label>
              <input
                id="task-due-date"
                type="date"
                value={dueDate}
                onChange={(e) => {
                  setDueDate(e.target.value);
                  if (errors.dueDate) {
                    setErrors((prev) => ({ ...prev, dueDate: undefined }));
                  }
                }}
                aria-invalid={Boolean(errors.dueDate)}
                className={`mt-1.5 w-full rounded-lg border px-3.5 py-2.5 text-sm text-[#1E1B3A] font-mono-tabular focus:outline-none focus:ring-2 ${
                  errors.dueDate
                    ? 'border-[#DC2626] bg-[#FEF2F2] focus:border-[#DC2626] focus:ring-[#FECACA]'
                    : 'border-[#DCD8EB] bg-[#FAF9FE] focus:border-[#6D28D9] focus:bg-white focus:ring-[#DDD6FE]'
                }`}
              />
              {errors.dueDate && (
                <p
                  role="alert"
                  className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-[#B91C1C]"
                >
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                  <span>{errors.dueDate}</span>
                </p>
              )}
            </div>
          </div>

          {/* Priority & Status */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <span className="block text-sm font-medium text-[#1E1B3A]">
                Priority
              </span>
              <div className="mt-1.5 grid grid-cols-3 gap-1.5 rounded-lg bg-[#F3F1FA] p-1">
                {PRIORITIES.map((item) => {
                  const selected = priority === item;
                  return (
                    <button
                      key={item}
                      type="button"
                      onClick={() => setPriority(item)}
                      className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition-all whitespace-nowrap ${
                        selected
                          ? 'bg-white text-[#4C1D95] shadow-sm'
                          : 'text-[#524E6E] hover:text-[#1E1B3A]'
                      }`}
                    >
                      {item}
                    </button>
                  );
                })}
              </div>
            </div>

            {editingTask && (
              <div>
                <span className="block text-sm font-medium text-[#1E1B3A]">
                  Status
                </span>
                <div className="mt-1.5 grid grid-cols-2 gap-1.5 rounded-lg bg-[#F3F1FA] p-1">
                  {(['pending', 'completed'] as TaskStatus[]).map((item) => {
                    const selected = status === item;
                    return (
                      <button
                        key={item}
                        type="button"
                        onClick={() => setStatus(item)}
                        className={`rounded-md px-2.5 py-1.5 text-xs font-medium capitalize transition-all whitespace-nowrap ${
                          selected
                            ? 'bg-white text-[#4C1D95] shadow-sm'
                            : 'text-[#524E6E] hover:text-[#1E1B3A]'
                        }`}
                      >
                        {item}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Footer Buttons */}
          <div className="flex items-center justify-end gap-3 border-t border-[#ECEAF4] pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-[#DCD8EB] bg-white px-4 py-2 text-sm font-medium text-[#524E6E] hover:bg-[#F4F2FA] hover:text-[#1E1B3A] transition-colors whitespace-nowrap"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-[#6D28D9] px-5 py-2 text-sm font-medium text-white hover:bg-[#5B21B6] transition-colors whitespace-nowrap"
            >
              {editingTask ? 'Save Changes' : 'Create Task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
