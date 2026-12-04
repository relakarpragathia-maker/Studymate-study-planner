import React from 'react';
import {
  AlertTriangle,
  BookOpen,
  Check,
  Edit3,
  Flag,
  Plus,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import { Priority, StudyTask } from '../types/task';
import { formatDisplayDate, getRelativeDueInfo } from '../utils/storage';

interface TaskListProps {
  tasks: StudyTask[];
  totalTaskCount: number;
  onToggleStatus: (id: string) => void;
  onEditTask: (task: StudyTask) => void;
  onRequestDelete: (task: StudyTask) => void;
  onOpenAddModal: () => void;
  onResetFilters: () => void;
  onRestoreSamples: () => void;
}

const getPriorityIndicator = (priority: Priority) => {
  switch (priority) {
    case 'High':
      return {
        color: 'text-[#B91C1C]',
        label: 'High priority',
      };
    case 'Medium':
      return {
        color: 'text-[#B45309]',
        label: 'Medium priority',
      };
    case 'Low':
    default:
      return {
        color: 'text-[#0369A1]',
        label: 'Low priority',
      };
  }
};

export const TaskList: React.FC<TaskListProps> = ({
  tasks,
  totalTaskCount,
  onToggleStatus,
  onEditTask,
  onRequestDelete,
  onOpenAddModal,
  onResetFilters,
  onRestoreSamples,
}) => {
  if (totalTaskCount === 0) {
    return (
      <div className="rounded-2xl border border-[#E6E4F0] bg-white px-6 py-16 text-center shadow-[0_1px_3px_rgba(30,27,58,0.04)]">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[#EDE9FE] text-[#6D28D9]">
          <BookOpen className="h-6 w-6" />
        </div>
        <h2 className="mt-4 font-display text-lg font-semibold text-[#1E1B3A]">
          No study tasks yet
        </h2>
        <p className="mx-auto mt-1.5 max-w-md text-sm leading-relaxed text-[#524E6E]">
          Add your first assignment, lab report, or exam review session to start
          tracking deadlines and progress.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={onOpenAddModal}
            className="inline-flex items-center gap-2 rounded-lg bg-[#6D28D9] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#5B21B6] transition-colors whitespace-nowrap"
          >
            <Plus className="h-4 w-4" />
            <span>Add First Task</span>
          </button>
          <button
            type="button"
            onClick={onRestoreSamples}
            className="inline-flex items-center gap-2 rounded-lg border border-[#DCD8EB] bg-white px-4 py-2.5 text-sm font-medium text-[#524E6E] hover:bg-[#F4F2FA] hover:text-[#1E1B3A] transition-colors whitespace-nowrap"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Load Sample Tasks</span>
          </button>
        </div>
      </div>
    );
  }

  if (tasks.length === 0) {
    return (
      <div className="rounded-2xl border border-[#E6E4F0] bg-white px-6 py-14 text-center shadow-[0_1px_3px_rgba(30,27,58,0.04)]">
        <h2 className="font-display text-base font-semibold text-[#1E1B3A]">
          No matching tasks found
        </h2>
        <p className="mx-auto mt-1.5 max-w-md text-sm text-[#524E6E]">
          Try adjusting your search query, status filter, or selected subject.
        </p>
        <button
          type="button"
          onClick={onResetFilters}
          className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#EDE9FE] px-4 py-2 text-sm font-medium text-[#5B21B6] hover:bg-[#DDD6FE] transition-colors whitespace-nowrap"
        >
          <span>Reset Filters</span>
        </button>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-[#E6E4F0] bg-white shadow-[0_1px_3px_rgba(30,27,58,0.04)] overflow-hidden">
      <ul className="divide-y divide-[#ECEAF4]">
        {tasks.map((task) => {
          const isCompleted = task.status === 'completed';
          const dueInfo = getRelativeDueInfo(task.dueDate, task.status);
          const prio = getPriorityIndicator(task.priority);

          const dueTextColor =
            dueInfo.tone === 'overdue'
              ? 'text-[#B91C1C] font-medium'
              : dueInfo.tone === 'today'
                ? 'text-[#B45309] font-medium'
                : dueInfo.tone === 'completed'
                  ? 'text-[#15803D] font-medium'
                  : 'text-[#524E6E]';

          return (
            <li
              key={task.id}
              className={`group flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-start sm:justify-between sm:px-6 transition-colors duration-150 ${
                isCompleted ? 'bg-[#FAF9FD]' : 'hover:bg-[#FAF9FE]'
              }`}
            >
              <div className="flex items-start gap-3.5 min-w-0 flex-1">
                <button
                  type="button"
                  onClick={() => onToggleStatus(task.id)}
                  aria-label={
                    isCompleted
                      ? `Mark "${task.title}" as pending`
                      : `Mark "${task.title}" as completed`
                  }
                  aria-pressed={isCompleted}
                  className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6D28D9] ${
                    isCompleted
                      ? 'border-[#6D28D9] bg-[#6D28D9] text-white'
                      : 'border-[#C4B5FD] bg-white text-transparent hover:border-[#6D28D9] hover:bg-[#F5F3FF]'
                  }`}
                >
                  <Check className="h-3.5 w-3.5" />
                </button>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
                    <h3
                      className={`text-sm font-semibold leading-snug ${
                        isCompleted
                          ? 'line-through text-[#7B7696]'
                          : 'text-[#1E1B3A]'
                      }`}
                    >
                      {task.title}
                    </h3>
                  </div>

                  {task.description && (
                    <p
                      className={`mt-1 text-sm leading-relaxed ${
                        isCompleted ? 'text-[#8E89A8]' : 'text-[#524E6E]'
                      }`}
                    >
                      {task.description}
                    </p>
                  )}

                  {/* Unboxed clean inline metadata */}
                  <div className="mt-2 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#6B6687]">
                    <span className="font-medium text-[#4C1D95]">
                      {task.subject}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono-tabular">
                      {formatDisplayDate(task.dueDate)}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className={`inline-flex items-center gap-1 ${dueTextColor}`}>
                      {dueInfo.tone === 'overdue' && (
                        <AlertTriangle className="h-3 w-3 shrink-0" />
                      )}
                      <span>{dueInfo.label}</span>
                    </span>
                    <span aria-hidden="true">·</span>
                    <span
                      className={`inline-flex items-center gap-1 font-medium ${prio.color}`}
                    >
                      <Flag className="h-3 w-3 shrink-0" />
                      <span>{prio.label}</span>
                    </span>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-end gap-1.5 pl-8 sm:pl-0 shrink-0">
                <button
                  type="button"
                  onClick={() => onToggleStatus(task.id)}
                  className="rounded-lg border border-[#E6E4F0] bg-white px-2.5 py-1.5 text-xs font-medium text-[#524E6E] hover:bg-[#F3F1FA] hover:text-[#1E1B3A] transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6D28D9]"
                >
                  {isCompleted ? 'Reopen' : 'Complete'}
                </button>
                <button
                  type="button"
                  onClick={() => onEditTask(task)}
                  aria-label={`Edit "${task.title}"`}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#E6E4F0] bg-white text-[#524E6E] hover:bg-[#EDE9FE] hover:text-[#4C1D95] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6D28D9]"
                >
                  <Edit3 className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => onRequestDelete(task)}
                  aria-label={`Delete "${task.title}"`}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#E6E4F0] bg-white text-[#524E6E] hover:bg-[#FEE2E2] hover:text-[#B91C1C] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B91C1C]"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
};
