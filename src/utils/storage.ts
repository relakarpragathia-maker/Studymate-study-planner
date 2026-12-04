import {
  Priority,
  SortOption,
  StatusFilter,
  StudyTask,
  Subject,
  SubjectFilter,
} from '../types/task';

const TASKS_STORAGE_KEY = 'studymate_tasks_v1';
const SEEDED_STORAGE_KEY = 'studymate_seeded_v1';

export function getLocalDateString(offsetDays = 0): string {
  const date = new Date();
  date.setHours(0, 0, 0, 0);
  date.setDate(date.getDate() + offsetDays);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function parseLocalDate(dateStr: string): Date {
  const [year, month, day] = dateStr.split('-').map(Number);
  return new Date(year, (month || 1) - 1, day || 1);
}

export function getDaysFromToday(dateStr: string): number {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = parseLocalDate(dateStr);
  target.setHours(0, 0, 0, 0);
  return Math.round((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
}

export function formatDisplayDate(dateStr: string): string {
  const date = parseLocalDate(dateStr);
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function getRelativeDueInfo(
  dateStr: string,
  status: StudyTask['status']
): {
  label: string;
  tone: 'overdue' | 'today' | 'soon' | 'upcoming' | 'completed';
} {
  if (status === 'completed') {
    return { label: 'Completed', tone: 'completed' };
  }
  const diff = getDaysFromToday(dateStr);
  if (diff < 0) {
    const days = Math.abs(diff);
    return {
      label: days === 1 ? 'Overdue by 1 day' : `Overdue by ${days} days`,
      tone: 'overdue',
    };
  }
  if (diff === 0) {
    return { label: 'Due today', tone: 'today' };
  }
  if (diff === 1) {
    return { label: 'Due tomorrow', tone: 'soon' };
  }
  if (diff <= 3) {
    return { label: `Due in ${diff} days`, tone: 'soon' };
  }
  return { label: `Due in ${diff} days`, tone: 'upcoming' };
}

export function createSampleTasks(): StudyTask[] {
  const now = new Date().toISOString();
  return [
    {
      id: 'task-sample-1',
      title: 'Linear Algebra Eigenvalues Problem Set',
      description:
        'Complete exercises 4.1 through 4.12 on characteristic polynomials and diagonalization.',
      subject: 'Mathematics',
      dueDate: getLocalDateString(1),
      priority: 'High',
      status: 'pending',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'task-sample-2',
      title: 'Implement Binary Search Tree in TypeScript',
      description:
        'Write insert, search, delete, and level-order traversal methods with unit test coverage.',
      subject: 'Programming',
      dueDate: getLocalDateString(0),
      priority: 'High',
      status: 'pending',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'task-sample-3',
      title: 'Neural Networks Backpropagation Lab Notes',
      description:
        'Review chain-rule gradient derivations and summarize activation function trade-offs.',
      subject: 'Artificial Intelligence',
      dueDate: getLocalDateString(3),
      priority: 'Medium',
      status: 'pending',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'task-sample-4',
      title: 'Prepare Technical Writing Literature Outline',
      description:
        'Organize five peer-reviewed citations and draft the methodology section outline.',
      subject: 'Other',
      dueDate: getLocalDateString(6),
      priority: 'Low',
      status: 'pending',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'task-sample-5',
      title: 'Discrete Probability Practice Quiz',
      description:
        'Finished Bayes theorem and conditional expectation review sheet ahead of Friday seminar.',
      subject: 'Mathematics',
      dueDate: getLocalDateString(-1),
      priority: 'Medium',
      status: 'completed',
      createdAt: now,
      updatedAt: now,
    },
  ];
}

export function loadTasksFromStorage(): {
  tasks: StudyTask[];
  error: string | null;
} {
  try {
    const rawTasks = window.localStorage.getItem(TASKS_STORAGE_KEY);
    const hasSeeded = window.localStorage.getItem(SEEDED_STORAGE_KEY);

    if (rawTasks === null && !hasSeeded) {
      const seeded = createSampleTasks();
      window.localStorage.setItem(TASKS_STORAGE_KEY, JSON.stringify(seeded));
      window.localStorage.setItem(SEEDED_STORAGE_KEY, 'true');
      return { tasks: seeded, error: null };
    }

    if (rawTasks === null) {
      return { tasks: [], error: null };
    }

    const parsed = JSON.parse(rawTasks);
    if (!Array.isArray(parsed)) {
      return {
        tasks: [],
        error: 'Saved task data was corrupted and could not be loaded.',
      };
    }

    const validTasks: StudyTask[] = parsed.filter(
      (item): item is StudyTask =>
        Boolean(item) &&
        typeof item.id === 'string' &&
        typeof item.title === 'string' &&
        typeof item.dueDate === 'string' &&
        (item.status === 'pending' || item.status === 'completed')
    );

    return { tasks: validTasks, error: null };
  } catch {
    return {
      tasks: [],
      error: 'Unable to access browser Local Storage. Changes may not persist.',
    };
  }
}

export function saveTasksToStorage(tasks: StudyTask[]): string | null {
  try {
    window.localStorage.setItem(TASKS_STORAGE_KEY, JSON.stringify(tasks));
    window.localStorage.setItem(SEEDED_STORAGE_KEY, 'true');
    return null;
  } catch {
    return 'Could not save changes to browser Local Storage.';
  }
}

const PRIORITY_WEIGHT: Record<Priority, number> = {
  High: 3,
  Medium: 2,
  Low: 1,
};

export function filterAndSortTasks(
  tasks: StudyTask[],
  options: {
    searchQuery: string;
    statusFilter: StatusFilter;
    subjectFilter: SubjectFilter;
    sortBy: SortOption;
  }
): StudyTask[] {
  const query = options.searchQuery.trim().toLowerCase();

  const filtered = tasks.filter((task) => {
    if (options.statusFilter !== 'all' && task.status !== options.statusFilter) {
      return false;
    }
    if (
      options.subjectFilter !== 'All' &&
      task.subject !== options.subjectFilter
    ) {
      return false;
    }
    if (query && !task.title.toLowerCase().includes(query)) {
      return false;
    }
    return true;
  });

  return [...filtered].sort((a, b) => {
    if (options.sortBy === 'dueDateAsc') {
      const dateDiff =
        parseLocalDate(a.dueDate).getTime() -
        parseLocalDate(b.dueDate).getTime();
      if (dateDiff !== 0) return dateDiff;
      return PRIORITY_WEIGHT[b.priority] - PRIORITY_WEIGHT[a.priority];
    }

    if (options.sortBy === 'dueDateDesc') {
      const dateDiff =
        parseLocalDate(b.dueDate).getTime() -
        parseLocalDate(a.dueDate).getTime();
      if (dateDiff !== 0) return dateDiff;
      return PRIORITY_WEIGHT[b.priority] - PRIORITY_WEIGHT[a.priority];
    }

    if (options.sortBy === 'priorityDesc') {
      const prioDiff = PRIORITY_WEIGHT[b.priority] - PRIORITY_WEIGHT[a.priority];
      if (prioDiff !== 0) return prioDiff;
      return (
        parseLocalDate(a.dueDate).getTime() -
        parseLocalDate(b.dueDate).getTime()
      );
    }

    // priorityAsc
    const prioDiff = PRIORITY_WEIGHT[a.priority] - PRIORITY_WEIGHT[b.priority];
    if (prioDiff !== 0) return prioDiff;
    return (
      parseLocalDate(a.dueDate).getTime() -
      parseLocalDate(b.dueDate).getTime()
    );
  });
}

export function getSubjectMeta(subject: Subject): {
  accentBg: string;
  accentText: string;
  barColor: string;
} {
  switch (subject) {
    case 'Mathematics':
      return {
        accentBg: 'bg-[#EDE9FE]',
        accentText: 'text-[#5B21B6]',
        barColor: 'bg-[#7C3AED]',
      };
    case 'Programming':
      return {
        accentBg: 'bg-[#E0F2FE]',
        accentText: 'text-[#0369A1]',
        barColor: 'bg-[#0284C7]',
      };
    case 'Artificial Intelligence':
      return {
        accentBg: 'bg-[#E0E7FF]',
        accentText: 'text-[#3730A3]',
        barColor: 'bg-[#4F46E5]',
      };
    case 'Other':
    default:
      return {
        accentBg: 'bg-[#F1F5F9]',
        accentText: 'text-[#334155]',
        barColor: 'bg-[#64748B]',
      };
  }
}
