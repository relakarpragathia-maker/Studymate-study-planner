import { useCallback, useEffect, useMemo, useState } from 'react';
import { AlertCircle, Plus } from 'lucide-react';
import { DashboardOverview } from './components/DashboardOverview';
import { DeleteConfirmModal } from './components/DeleteConfirmModal';
import { ScheduleView } from './components/ScheduleView';
import { Sidebar } from './components/Sidebar';
import { TaskControls } from './components/TaskControls';
import { TaskList } from './components/TaskList';
import { TaskModal } from './components/TaskModal';
import { Toast, ToastMessage } from './components/Toast';
import { TopBar } from './components/TopBar';
import {
  ActiveView,
  SortOption,
  StatusFilter,
  StudyTask,
  Subject,
  SubjectFilter,
  TaskFormValues,
  TaskStatus,
} from './types/task';
import {
  createSampleTasks,
  filterAndSortTasks,
  loadTasksFromStorage,
  saveTasksToStorage,
} from './utils/storage';

export default function App() {
  const [tasks, setTasks] = useState<StudyTask[]>(() => {
    const { tasks: loaded } = loadTasksFromStorage();
    return loaded;
  });
  const [storageError, setStorageError] = useState<string | null>(() => {
    const { error } = loadTasksFromStorage();
    return error;
  });

  const [activeView, setActiveView] = useState<ActiveView>('dashboard');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [subjectFilter, setSubjectFilter] = useState<SubjectFilter>('All');
  const [sortBy, setSortBy] = useState<SortOption>('dueDateAsc');

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<StudyTask | null>(null);
  const [taskToDelete, setTaskToDelete] = useState<StudyTask | null>(null);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const showToast = useCallback(
    (message: string, type: ToastMessage['type'] = 'success') => {
      setToast({ id: Date.now(), type, message });
    },
    []
  );

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => {
      setToast(null);
    }, 3500);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const persistTasks = useCallback((nextTasks: StudyTask[]) => {
    setTasks(nextTasks);
    const saveError = saveTasksToStorage(nextTasks);
    setStorageError(saveError);
    return !saveError;
  }, []);

  const handleOpenAddModal = useCallback(() => {
    setEditingTask(null);
    setIsTaskModalOpen(true);
  }, []);

  const handleOpenEditModal = useCallback((task: StudyTask) => {
    setEditingTask(task);
    setIsTaskModalOpen(true);
  }, []);

  const handleSaveTask = useCallback(
    (values: TaskFormValues) => {
      const now = new Date().toISOString();

      if (editingTask) {
        const updatedTasks = tasks.map((item) =>
          item.id === editingTask.id
            ? {
                ...item,
                ...values,
                updatedAt: now,
              }
            : item
        );
        const ok = persistTasks(updatedTasks);
        setIsTaskModalOpen(false);
        setEditingTask(null);
        showToast(
          ok
            ? `Updated "${values.title}".`
            : 'Task updated in memory, but storage failed.',
          ok ? 'success' : 'error'
        );
      } else {
        const newId =
          typeof crypto !== 'undefined' && crypto.randomUUID
            ? `task-${crypto.randomUUID()}`
            : `task-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

        const newTask: StudyTask = {
          id: newId,
          ...values,
          createdAt: now,
          updatedAt: now,
        };

        const ok = persistTasks([newTask, ...tasks]);
        setIsTaskModalOpen(false);
        showToast(
          ok
            ? `Added "${values.title}".`
            : 'Task added in memory, but storage failed.',
          ok ? 'success' : 'error'
        );
      }
    },
    [editingTask, persistTasks, showToast, tasks]
  );

  const handleToggleStatus = useCallback(
    (taskId: string) => {
      const target = tasks.find((t) => t.id === taskId);
      if (!target) return;

      const nextStatus: TaskStatus =
        target.status === 'completed' ? 'pending' : 'completed';
      const now = new Date().toISOString();

      const updatedTasks = tasks.map((item) =>
        item.id === taskId
          ? { ...item, status: nextStatus, updatedAt: now }
          : item
      );

      persistTasks(updatedTasks);
      showToast(
        nextStatus === 'completed'
          ? `Completed "${target.title}".`
          : `Reopened "${target.title}".`
      );
    },
    [persistTasks, showToast, tasks]
  );

  const handleConfirmDelete = useCallback(() => {
    if (!taskToDelete) return;
    const deletedTitle = taskToDelete.title;
    const remaining = tasks.filter((t) => t.id !== taskToDelete.id);
    persistTasks(remaining);
    setTaskToDelete(null);
    showToast(`Deleted "${deletedTitle}".`);
  }, [persistTasks, showToast, taskToDelete, tasks]);

  const handleRestoreSamples = useCallback(() => {
    const samples = createSampleTasks();
    persistTasks(samples);
    showToast('Sample study tasks loaded.');
  }, [persistTasks, showToast]);

  const handleViewAllTasks = useCallback((subject: SubjectFilter = 'All') => {
    setSubjectFilter(subject);
    setActiveView('tasks');
  }, []);

  const handleResetFilters = useCallback(() => {
    setSearchQuery('');
    setStatusFilter('all');
    setSubjectFilter('All');
  }, []);

  const filteredTasks = useMemo(
    () =>
      filterAndSortTasks(tasks, {
        searchQuery,
        statusFilter,
        subjectFilter,
        sortBy,
      }),
    [tasks, searchQuery, statusFilter, subjectFilter, sortBy]
  );

  const statusCountsForSubject = useMemo(() => {
    const subset =
      subjectFilter === 'All'
        ? tasks
        : tasks.filter((t) => t.subject === subjectFilter);
    const pending = subset.filter((t) => t.status === 'pending').length;
    const completed = subset.length - pending;
    return {
      all: subset.length,
      pending,
      completed,
    };
  }, [tasks, subjectFilter]);

  const defaultModalSubject: Subject =
    subjectFilter === 'All' ? 'Mathematics' : subjectFilter;

  return (
    <div className="min-h-screen flex bg-[#F7F6FB] text-[#1E1B3A]">
      <Sidebar
        activeView={activeView}
        onSelectView={setActiveView}
        subjectFilter={subjectFilter}
        onSelectSubject={setSubjectFilter}
        tasks={tasks}
        isMobileOpen={isMobileMenuOpen}
        onCloseMobile={() => setIsMobileMenuOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar
          activeView={activeView}
          subjectFilter={subjectFilter}
          onOpenMobileMenu={() => setIsMobileMenuOpen(true)}
          onOpenAddModal={handleOpenAddModal}
        />

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 lg:px-8 space-y-6">
          {storageError && (
            <div
              role="alert"
              className="flex items-center gap-3 rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-sm text-[#991B1B]"
            >
              <AlertCircle className="h-4 w-4 shrink-0 text-[#DC2626]" />
              <span>{storageError}</span>
            </div>
          )}

          {activeView === 'dashboard' && (
            <DashboardOverview
              tasks={tasks}
              onToggleStatus={handleToggleStatus}
              onEditTask={handleOpenEditModal}
              onOpenAddModal={handleOpenAddModal}
              onViewAllTasks={handleViewAllTasks}
            />
          )}

          {activeView === 'tasks' && (
            <div className="space-y-5">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h1 className="font-display text-2xl font-bold tracking-tight text-[#1E1B3A]">
                    {subjectFilter === 'All'
                      ? 'All Study Tasks'
                      : `${subjectFilter} Tasks`}
                  </h1>
                  <p className="text-sm text-[#524E6E]">
                    Search, filter, sort, and manage your assignments and
                    study milestones.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleOpenAddModal}
                  className="inline-flex sm:hidden items-center justify-center gap-2 rounded-lg bg-[#6D28D9] px-4 py-2 text-sm font-medium text-white hover:bg-[#5B21B6] transition-colors whitespace-nowrap"
                >
                  <Plus className="h-4 w-4" />
                  <span>Add Task</span>
                </button>
              </div>

              <TaskControls
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
                statusFilter={statusFilter}
                onStatusFilterChange={setStatusFilter}
                subjectFilter={subjectFilter}
                onSubjectFilterChange={setSubjectFilter}
                sortBy={sortBy}
                onSortChange={setSortBy}
                counts={statusCountsForSubject}
              />

              <TaskList
                tasks={filteredTasks}
                totalTaskCount={tasks.length}
                onToggleStatus={handleToggleStatus}
                onEditTask={handleOpenEditModal}
                onRequestDelete={setTaskToDelete}
                onOpenAddModal={handleOpenAddModal}
                onResetFilters={handleResetFilters}
                onRestoreSamples={handleRestoreSamples}
              />
            </div>
          )}

          {activeView === 'schedule' && (
            <div className="space-y-5">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h1 className="font-display text-2xl font-bold tracking-tight text-[#1E1B3A]">
                    Study Schedule
                  </h1>
                  <p className="text-sm text-[#524E6E]">
                    Chronological view of overdue, today’s, and upcoming study
                    deadlines.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <label
                    htmlFor="schedule-subject-filter"
                    className="text-xs font-medium text-[#524E6E] whitespace-nowrap"
                  >
                    Subject:
                  </label>
                  <select
                    id="schedule-subject-filter"
                    value={subjectFilter}
                    onChange={(e) =>
                      setSubjectFilter(e.target.value as SubjectFilter)
                    }
                    className="rounded-lg border border-[#DCD8EB] bg-white px-3 py-2 text-sm text-[#1E1B3A] focus:border-[#6D28D9] focus:outline-none focus:ring-2 focus:ring-[#DDD6FE]"
                  >
                    <option value="All">All Subjects</option>
                    <option value="Mathematics">Mathematics</option>
                    <option value="Programming">Programming</option>
                    <option value="Artificial Intelligence">
                      Artificial Intelligence
                    </option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>

              <ScheduleView
                tasks={tasks}
                subjectFilter={subjectFilter}
                onSubjectFilterChange={setSubjectFilter}
                onToggleStatus={handleToggleStatus}
                onEditTask={handleOpenEditModal}
                onRequestDelete={setTaskToDelete}
                onOpenAddModal={handleOpenAddModal}
              />
            </div>
          )}
        </main>
      </div>

      <TaskModal
        isOpen={isTaskModalOpen}
        editingTask={editingTask}
        defaultSubject={defaultModalSubject}
        onClose={() => {
          setIsTaskModalOpen(false);
          setEditingTask(null);
        }}
        onSave={handleSaveTask}
      />

      <DeleteConfirmModal
        task={taskToDelete}
        onCancel={() => setTaskToDelete(null)}
        onConfirm={handleConfirmDelete}
      />

      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
