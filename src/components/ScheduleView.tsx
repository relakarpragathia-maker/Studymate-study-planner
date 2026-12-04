import React from 'react';
import { Calendar, Check, Edit3, Plus, Trash2 } from 'lucide-react';
import { StudyTask, SubjectFilter } from '../types/task';
import {
  formatDisplayDate,
  getDaysFromToday,
  parseLocalDate,
} from '../utils/storage';

interface ScheduleViewProps {
  tasks: StudyTask[];
  subjectFilter: SubjectFilter;
  onSubjectFilterChange: (subject: SubjectFilter) => void;
  onToggleStatus: (id: string) => void;
  onEditTask: (task: StudyTask) => void;
  onRequestDelete: (task: StudyTask) => void;
  onOpenAddModal: () => void;
}

export const ScheduleView: React.FC<ScheduleViewProps> = ({
  tasks,
  subjectFilter,
  onToggleStatus,
  onEditTask,
  onRequestDelete,
  onOpenAddModal,
}) => {
  const visibleTasks =
    subjectFilter === 'All'
      ? tasks
      : tasks.filter((t) => t.subject === subjectFilter);

  const pending = [...visibleTasks]
    .filter((t) => t.status === 'pending')
    .sort(
      (a, b) =>
        parseLocalDate(a.dueDate).getTime() -
        parseLocalDate(b.dueDate).getTime()
    );

  const completed = [...visibleTasks]
    .filter((t) => t.status === 'completed')
    .sort(
      (a, b) =>
        parseLocalDate(b.dueDate).getTime() -
        parseLocalDate(a.dueDate).getTime()
    );

  const overdue = pending.filter((t) => getDaysFromToday(t.dueDate) < 0);
  const dueToday = pending.filter((t) => getDaysFromToday(t.dueDate) === 0);
  const thisWeek = pending.filter((t) => {
    const diff = getDaysFromToday(t.dueDate);
    return diff >= 1 && diff <= 7;
  });
  const later = pending.filter((t) => getDaysFromToday(t.dueDate) > 7);

  const groups: {
    id: string;
    title: string;
    subtitle: string;
    items: StudyTask[];
    accentText: string;
  }[] = [
    {
      id: 'overdue',
      title: 'Overdue',
      subtitle: 'Past due date — prioritize these first',
      items: overdue,
      accentText: 'text-[#B91C1C]',
    },
    {
      id: 'today',
      title: 'Due Today',
      subtitle: 'Scheduled for completion today',
      items: dueToday,
      accentText: 'text-[#B45309]',
    },
    {
      id: 'week',
      title: 'Next 7 Days',
      subtitle: 'Upcoming deadlines this week',
      items: thisWeek,
      accentText: 'text-[#0369A1]',
    },
    {
      id: 'later',
      title: 'Upcoming Later',
      subtitle: 'Longer-term assignments and exam prep',
      items: later,
      accentText: 'text-[#5B21B6]',
    },
    {
      id: 'completed',
      title: 'Completed',
      subtitle: 'Finished study work',
      items: completed,
      accentText: 'text-[#15803D]',
    },
  ].filter((group) => group.items.length > 0);

  if (visibleTasks.length === 0) {
    return (
      <div className="rounded-2xl border border-[#E6E4F0] bg-white px-6 py-16 text-center shadow-[0_1px_3px_rgba(30,27,58,0.04)]">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[#E0F2FE] text-[#0284C7]">
          <Calendar className="h-6 w-6" />
        </div>
        <h2 className="mt-4 font-display text-lg font-semibold text-[#1E1B3A]">
          Your study schedule is clear
        </h2>
        <p className="mx-auto mt-1.5 max-w-md text-sm text-[#524E6E]">
          {subjectFilter === 'All'
            ? 'Add assignments with due dates to see your timeline organized by urgency.'
            : `No tasks found under ${subjectFilter}. Add a task or select another subject.`}
        </p>
        <button
          type="button"
          onClick={onOpenAddModal}
          className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#6D28D9] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#5B21B6] transition-colors whitespace-nowrap"
        >
          <Plus className="h-4 w-4" />
          <span>Add Task</span>
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {groups.map((group) => (
        <section
          key={group.id}
          className="rounded-2xl border border-[#E6E4F0] bg-white shadow-[0_1px_3px_rgba(30,27,58,0.04)] overflow-hidden"
        >
          <div className="flex items-center justify-between gap-4 border-b border-[#ECEAF4] px-6 py-4">
            <div>
              <h2
                className={`font-display text-base font-semibold ${group.accentText}`}
              >
                {group.title}
              </h2>
              <p className="text-xs text-[#6B6687]">{group.subtitle}</p>
            </div>
            <span className="font-mono-tabular text-xs font-medium text-[#524E6E]">
              {group.items.length}{' '}
              {group.items.length === 1 ? 'task' : 'tasks'}
            </span>
          </div>

          <ul className="divide-y divide-[#ECEAF4]">
            {group.items.map((task) => {
              const isCompleted = task.status === 'completed';
              return (
                <li
                  key={task.id}
                  className="flex flex-col gap-3 px-6 py-4 sm:flex-row sm:items-center sm:justify-between hover:bg-[#FAF9FE] transition-colors"
                >
                  <div className="flex items-start gap-3.5 min-w-0">
                    <button
                      type="button"
                      onClick={() => onToggleStatus(task.id)}
                      aria-label={
                        isCompleted
                          ? `Mark "${task.title}" as pending`
                          : `Mark "${task.title}" as completed`
                      }
                      className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors ${
                        isCompleted
                          ? 'border-[#6D28D9] bg-[#6D28D9] text-white'
                          : 'border-[#C4B5FD] bg-white text-transparent hover:border-[#6D28D9] hover:bg-[#F5F3FF]'
                      }`}
                    >
                      <Check className="h-3.5 w-3.5" />
                    </button>

                    <div className="min-w-0">
                      <p
                        className={`text-sm font-medium ${
                          isCompleted
                            ? 'line-through text-[#7B7696]'
                            : 'text-[#1E1B3A]'
                        }`}
                      >
                        {task.title}
                      </p>
                      <div className="mt-1 flex flex-wrap items-center gap-x-2 text-xs text-[#6B6687]">
                        <span className="text-[#4C1D95] font-medium">
                          {task.subject}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{task.priority} priority</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono-tabular">
                          {formatDisplayDate(task.dueDate)}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-end gap-1.5 pl-8 sm:pl-0 shrink-0">
                    <button
                      type="button"
                      onClick={() => onEditTask(task)}
                      aria-label={`Edit "${task.title}"`}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#E6E4F0] bg-white text-[#524E6E] hover:bg-[#EDE9FE] hover:text-[#4C1D95] transition-colors"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onRequestDelete(task)}
                      aria-label={`Delete "${task.title}"`}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#E6E4F0] bg-white text-[#524E6E] hover:bg-[#FEE2E2] hover:text-[#B91C1C] transition-colors"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
};
