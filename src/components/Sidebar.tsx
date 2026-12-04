import React from 'react';
import {
  BookOpen,
  CalendarClock,
  CheckSquare,
  LayoutDashboard,
  X,
} from 'lucide-react';
import {
  ActiveView,
  SUBJECTS,
  StudyTask,
  SubjectFilter,
} from '../types/task';

interface SidebarProps {
  activeView: ActiveView;
  onSelectView: (view: ActiveView) => void;
  subjectFilter: SubjectFilter;
  onSelectSubject: (subject: SubjectFilter) => void;
  tasks: StudyTask[];
  isMobileOpen: boolean;
  onCloseMobile: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeView,
  onSelectView,
  subjectFilter,
  onSelectSubject,
  tasks,
  isMobileOpen,
  onCloseMobile,
}) => {
  const navItems: {
    id: ActiveView;
    label: string;
    icon: React.ReactNode;
  }[] = [
    {
      id: 'dashboard',
      label: 'Dashboard',
      icon: <LayoutDashboard className="h-4 w-4 shrink-0" />,
    },
    {
      id: 'tasks',
      label: 'All Tasks',
      icon: <CheckSquare className="h-4 w-4 shrink-0" />,
    },
    {
      id: 'schedule',
      label: 'Study Schedule',
      icon: <CalendarClock className="h-4 w-4 shrink-0" />,
    },
  ];

  const pendingBySubject = (subject: SubjectFilter) => {
    if (subject === 'All') {
      return tasks.filter((t) => t.status === 'pending').length;
    }
    return tasks.filter(
      (t) => t.subject === subject && t.status === 'pending'
    ).length;
  };

  const handleNavClick = (view: ActiveView) => {
    onSelectView(view);
    onCloseMobile();
  };

  const handleSubjectClick = (subject: SubjectFilter) => {
    onSelectSubject(subject);
    if (activeView === 'dashboard') {
      onSelectView('tasks');
    }
    onCloseMobile();
  };

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-white border-r border-[#E6E4F0] px-4 py-6">
      <div className="space-y-8">
        {/* Brand Wordmark */}
        <div className="flex items-center justify-between px-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#EDE9FE] text-[#6D28D9]">
              <BookOpen className="h-4 w-4" />
            </div>
            <span className="font-display text-lg font-bold tracking-tight text-[#1E1B3A] whitespace-nowrap">
              StudyMate
            </span>
          </div>
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close navigation menu"
            className="lg:hidden rounded-lg p-2 text-[#524E6E] hover:bg-[#F3F1FA] hover:text-[#1E1B3A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6D28D9]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Main Workspace Navigation */}
        <nav aria-label="Primary navigation" className="space-y-1">
          <p className="px-2 pb-1.5 text-xs font-medium text-[#6B6687]">
            Workspace
          </p>
          {navItems.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors duration-150 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6D28D9] ${
                  isActive
                    ? 'bg-[#EDE9FE] text-[#4C1D95]'
                    : 'text-[#524E6E] hover:bg-[#F4F2FA] hover:text-[#1E1B3A]'
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Subject Quick Filters */}
        <div className="space-y-1">
          <p className="px-2 pb-1.5 text-xs font-medium text-[#6B6687]">
            Subjects
          </p>
          <button
            type="button"
            onClick={() => handleSubjectClick('All')}
            className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-sm transition-colors duration-150 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6D28D9] ${
              subjectFilter === 'All' && activeView !== 'dashboard'
                ? 'bg-[#E0F2FE] font-medium text-[#075985]'
                : 'text-[#524E6E] hover:bg-[#F4F2FA] hover:text-[#1E1B3A]'
            }`}
          >
            <span className="truncate">All Subjects</span>
            <span className="font-mono-tabular text-xs text-[#6B6687]">
              {pendingBySubject('All')}
            </span>
          </button>
          {SUBJECTS.map((subject) => {
            const isSelected =
              subjectFilter === subject && activeView !== 'dashboard';
            return (
              <button
                key={subject}
                type="button"
                onClick={() => handleSubjectClick(subject)}
                className={`flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-sm transition-colors duration-150 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6D28D9] ${
                  isSelected
                    ? 'bg-[#E0F2FE] font-medium text-[#075985]'
                    : 'text-[#524E6E] hover:bg-[#F4F2FA] hover:text-[#1E1B3A]'
                }`}
              >
                <span className="truncate">{subject}</span>
                <span className="font-mono-tabular text-xs text-[#6B6687] shrink-0">
                  {pendingBySubject(subject)}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Subtle footer note */}
      <div className="border-t border-[#ECEAF4] pt-4 px-2">
        <p className="text-xs text-[#6B6687]">
          Student Study Planner
        </p>
        <p className="mt-0.5 text-xs text-[#8883A3]">
          Saved automatically in browser
        </p>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop fixed sidebar */}
      <aside className="hidden lg:block lg:w-64 lg:shrink-0">
        <div className="sticky top-0 h-screen">{sidebarContent}</div>
      </aside>

      {/* Mobile slide-over drawer */}
      {isMobileOpen && (
        <div
          className="fixed inset-0 z-40 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Navigation menu"
        >
          <div
            className="fixed inset-0 bg-[#1E1B3A]/25 backdrop-blur-[1px] transition-opacity"
            onClick={onCloseMobile}
          />
          <div className="relative z-50 w-72 max-w-[85vw] h-full shadow-xl">
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
};
