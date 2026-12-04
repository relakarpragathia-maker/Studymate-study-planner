import React from 'react';
import {
  AlertCircle,
  ArrowRight,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  ListTodo,
  Plus,
} from 'lucide-react';
import {
  SUBJECTS,
  StudyTask,
  Subject,
  SubjectFilter,
} from '../types/task';
import {
  formatDisplayDate,
  getDaysFromToday,
  getRelativeDueInfo,
  getSubjectMeta,
  parseLocalDate,
} from '../utils/storage';

interface DashboardOverviewProps {
  tasks: StudyTask[];
  onToggleStatus: (id: string) => void;
  onEditTask: (task: StudyTask) => void;
  onOpenAddModal: () => void;
  onViewAllTasks: (subject?: SubjectFilter) => void;
}

export const DashboardOverview: React.FC<DashboardOverviewProps> = ({
  tasks,
  onToggleStatus,
  onEditTask,
  onOpenAddModal,
  onViewAllTasks,
}) => {
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter((t) => t.status === 'completed').length;
  const pendingTasks = totalTasks - completedTasks;
  const completionRate =
    totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  const dueSoonOrOverdueCount = tasks.filter(
    (t) => t.status === 'pending' && getDaysFromToday(t.dueDate) <= 2
  ).length;

  const upcomingDeadlines = [...tasks]
    .filter((t) => t.status === 'pending')
    .sort(
      (a, b) =>
        parseLocalDate(a.dueDate).getTime() -
        parseLocalDate(b.dueDate).getTime()
    )
    .slice(0, 5);

  const subjectStats = SUBJECTS.map((subject: Subject) => {
    const subjectTasks = tasks.filter((t) => t.subject === subject);
    const done = subjectTasks.filter((t) => t.status === 'completed').length;
    const pending = subjectTasks.length - done;
    const pct =
      subjectTasks.length > 0
        ? Math.round((done / subjectTasks.length) * 100)
        : 0;
    return {
      subject,
      total: subjectTasks.length,
      done,
      pending,
      pct,
    };
  });

  const todayFormatted = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });

  return (
    <div className="space-y-6">
      {/* Header & Progress Banner */}
      <section className="rounded-2xl border border-[#E6E4F0] bg-white p-6 shadow-[0_1px_3px_rgba(30,27,58,0.04)]">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-1.5 max-w-2xl">
            <p className="text-xs font-medium text-[#6B6687]">
              {todayFormatted}
            </p>
            <h1 className="font-display text-2xl font-bold tracking-tight text-[#1E1B3A] sm:text-3xl text-balance">
              Your Study Overview
            </h1>
            <p className="text-sm leading-relaxed text-[#524E6E]">
              {totalTasks === 0
                ? 'Start organizing your semester by adding your first assignment, reading, or exam prep task.'
                : pendingTasks === 0
                  ? 'Every task on your planner is completed. Add a new assignment whenever you are ready.'
                  : `You have ${pendingTasks} pending ${pendingTasks === 1 ? 'task' : 'tasks'} across your courses${dueSoonOrOverdueCount > 0 ? `, including ${dueSoonOrOverdueCount} needing attention soon` : ''}.`}
            </p>
          </div>

          {/* Progress Indicator Block */}
          <div className="w-full lg:w-80 shrink-0 rounded-xl bg-[#F6F4FC] p-4 border border-[#E9E4FA]">
            <div className="flex items-baseline justify-between gap-4">
              <span className="text-xs font-medium text-[#524E6E]">
                Completion Progress
              </span>
              <span className="font-mono-tabular text-xl font-semibold text-[#5B21B6]">
                {completionRate}%
              </span>
            </div>
            <div
              className="mt-2.5 h-2.5 w-full overflow-hidden rounded-full bg-[#E2DCF7]"
              role="progressbar"
              aria-valuenow={completionRate}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Overall task completion progress"
            >
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#7C3AED] to-[#38BDF8] transition-all duration-300"
                style={{ width: `${completionRate}%` }}
              />
            </div>
            <p className="mt-2 text-xs text-[#6B6687] tabular-nums">
              {completedTasks} of {totalTasks}{' '}
              {totalTasks === 1 ? 'task' : 'tasks'} completed
            </p>
          </div>
        </div>
      </section>

      {/* Summary Metric Strip */}
      <section
        aria-label="Task summary metrics"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        <div className="rounded-xl border border-[#E6E4F0] bg-white p-5 shadow-[0_1px_2px_rgba(30,27,58,0.03)]">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-[#524E6E]">
              Total Tasks
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#EDE9FE] text-[#6D28D9]">
              <ListTodo className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-3 font-mono-tabular text-3xl font-semibold text-[#1E1B3A]">
            {totalTasks}
          </p>
          <p className="mt-1 text-xs text-[#6B6687]">Across all subjects</p>
        </div>

        <div className="rounded-xl border border-[#E6E4F0] bg-white p-5 shadow-[0_1px_2px_rgba(30,27,58,0.03)]">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-[#524E6E]">
              Pending Tasks
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#E0F2FE] text-[#0284C7]">
              <Clock className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-3 font-mono-tabular text-3xl font-semibold text-[#1E1B3A]">
            {pendingTasks}
          </p>
          <p className="mt-1 text-xs text-[#6B6687]">Remaining to finish</p>
        </div>

        <div className="rounded-xl border border-[#E6E4F0] bg-white p-5 shadow-[0_1px_2px_rgba(30,27,58,0.03)]">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-[#524E6E]">
              Completed Tasks
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#ECFDF5] text-[#15803D]">
              <CheckCircle2 className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-3 font-mono-tabular text-3xl font-semibold text-[#1E1B3A]">
            {completedTasks}
          </p>
          <p className="mt-1 text-xs text-[#6B6687]">
            {completionRate}% completion rate
          </p>
        </div>

        <div className="rounded-xl border border-[#E6E4F0] bg-white p-5 shadow-[0_1px_2px_rgba(30,27,58,0.03)]">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-[#524E6E]">
              Due Within 48h
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#FEF3C7] text-[#B45309]">
              <AlertCircle className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-3 font-mono-tabular text-3xl font-semibold text-[#1E1B3A]">
            {dueSoonOrOverdueCount}
          </p>
          <p className="mt-1 text-xs text-[#6B6687]">
            Includes any overdue work
          </p>
        </div>
      </section>

      {/* Two-Column Main Detail Area */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
        {/* Upcoming Deadlines */}
        <section className="lg:col-span-7 rounded-2xl border border-[#E6E4F0] bg-white shadow-[0_1px_3px_rgba(30,27,58,0.04)]">
          <div className="flex items-center justify-between gap-4 border-b border-[#ECEAF4] px-6 py-4">
            <div>
              <h2 className="font-display text-base font-semibold text-[#1E1B3A]">
                Upcoming Deadlines
              </h2>
              <p className="text-xs text-[#6B6687]">
                Pending assignments ordered by nearest due date
              </p>
            </div>
            <button
              type="button"
              onClick={() => onViewAllTasks('All')}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#6D28D9] hover:text-[#4C1D95] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6D28D9]"
            >
              <span>View all tasks</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          {upcomingDeadlines.length === 0 ? (
            <div className="px-6 py-12 text-center">
              <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-[#F3F1FA] text-[#6D28D9]">
                <Calendar className="h-5 w-5" />
              </div>
              <h3 className="mt-3 font-display text-sm font-semibold text-[#1E1B3A]">
                No upcoming deadlines
              </h3>
              <p className="mx-auto mt-1 max-w-sm text-xs leading-relaxed text-[#6B6687]">
                {totalTasks === 0
                  ? 'Add a study task with a due date to track upcoming deadlines here.'
                  : 'All your scheduled tasks are marked complete. Add a new task to plan ahead.'}
              </p>
              <button
                type="button"
                onClick={onOpenAddModal}
                className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-[#EDE9FE] px-4 py-2 text-xs font-medium text-[#5B21B6] hover:bg-[#DDD6FE] transition-colors whitespace-nowrap"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add Task</span>
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-[#ECEAF4]">
              {upcomingDeadlines.map((task) => {
                const dueInfo = getRelativeDueInfo(task.dueDate, task.status);
                const toneColor =
                  dueInfo.tone === 'overdue'
                    ? 'text-[#B91C1C]'
                    : dueInfo.tone === 'today'
                      ? 'text-[#B45309]'
                      : dueInfo.tone === 'soon'
                        ? 'text-[#0369A1]'
                        : 'text-[#524E6E]';

                return (
                  <li
                    key={task.id}
                    className="flex items-start justify-between gap-4 px-6 py-4 hover:bg-[#FAF9FE] transition-colors"
                  >
                    <div className="flex items-start gap-3.5 min-w-0">
                      <button
                        type="button"
                        onClick={() => onToggleStatus(task.id)}
                        aria-label={`Mark "${task.title}" as completed`}
                        className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border border-[#C4B5FD] bg-white text-transparent hover:border-[#6D28D9] hover:bg-[#F5F3FF] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6D28D9]"
                      >
                        <Check className="h-3.5 w-3.5" />
                      </button>

                      <div className="min-w-0">
                        <button
                          type="button"
                          onClick={() => onEditTask(task)}
                          className="text-left text-sm font-medium text-[#1E1B3A] hover:text-[#6D28D9] transition-colors line-clamp-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6D28D9]"
                        >
                          {task.title}
                        </button>
                        <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#6B6687]">
                          <span>{task.subject}</span>
                          <span aria-hidden="true">·</span>
                          <span>{task.priority} priority</span>
                          <span aria-hidden="true">·</span>
                          <span className={`font-medium ${toneColor}`}>
                            {dueInfo.label}
                          </span>
                        </div>
                      </div>
                    </div>

                    <span className="font-mono-tabular text-xs text-[#524E6E] shrink-0 pt-0.5">
                      {formatDisplayDate(task.dueDate)}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        {/* Subject Workload Breakdown */}
        <section className="lg:col-span-5 rounded-2xl border border-[#E6E4F0] bg-white shadow-[0_1px_3px_rgba(30,27,58,0.04)]">
          <div className="border-b border-[#ECEAF4] px-6 py-4">
            <h2 className="font-display text-base font-semibold text-[#1E1B3A]">
              Subjects & Progress
            </h2>
            <p className="text-xs text-[#6B6687]">
              Select a subject to filter your study tasks
            </p>
          </div>

          <div className="divide-y divide-[#ECEAF4]">
            {subjectStats.map((item) => {
              const meta = getSubjectMeta(item.subject);
              return (
                <button
                  key={item.subject}
                  type="button"
                  onClick={() => onViewAllTasks(item.subject)}
                  className="w-full px-6 py-4 text-left hover:bg-[#FAF9FE] transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#6D28D9]"
                >
                  <div className="flex items-center justify-between gap-4">
                    <span className="text-sm font-medium text-[#1E1B3A]">
                      {item.subject}
                    </span>
                    <span className="font-mono-tabular text-xs text-[#524E6E]">
                      {item.done}/{item.total} done
                    </span>
                  </div>
                  <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[#F1EFFA]">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${meta.barColor}`}
                      style={{ width: `${item.pct}%` }}
                    />
                  </div>
                  <div className="mt-1.5 flex items-center justify-between text-xs text-[#6B6687]">
                    <span>
                      {item.pending === 0
                        ? 'No pending work'
                        : `${item.pending} pending`}
                    </span>
                    <span className="font-mono-tabular">{item.pct}%</span>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
};
