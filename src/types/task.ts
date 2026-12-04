export type Subject =
  | 'Mathematics'
  | 'Programming'
  | 'Artificial Intelligence'
  | 'Other';

export type Priority = 'High' | 'Medium' | 'Low';

export type TaskStatus = 'pending' | 'completed';

export type StatusFilter = 'all' | 'pending' | 'completed';

export type SubjectFilter = 'All' | Subject;

export type SortOption =
  | 'dueDateAsc'
  | 'dueDateDesc'
  | 'priorityDesc'
  | 'priorityAsc';

export type ActiveView = 'dashboard' | 'tasks' | 'schedule';

export interface StudyTask {
  id: string;
  title: string;
  description: string;
  subject: Subject;
  dueDate: string; // YYYY-MM-DD
  priority: Priority;
  status: TaskStatus;
  createdAt: string;
  updatedAt: string;
}

export interface TaskFormValues {
  title: string;
  description: string;
  subject: Subject;
  dueDate: string;
  priority: Priority;
  status: TaskStatus;
}

export const SUBJECTS: Subject[] = [
  'Mathematics',
  'Programming',
  'Artificial Intelligence',
  'Other',
];

export const PRIORITIES: Priority[] = ['High', 'Medium', 'Low'];
