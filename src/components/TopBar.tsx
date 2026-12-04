import React from 'react';
import { Menu, Plus } from 'lucide-react';
import { ActiveView, SubjectFilter } from '../types/task';

interface TopBarProps {
  activeView: ActiveView;
  subjectFilter: SubjectFilter;
  onOpenMobileMenu: () => void;
  onOpenAddModal: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  activeView,
  subjectFilter,
  onOpenMobileMenu,
  onOpenAddModal,
}) => {
  const getBreadcrumb = () => {
    if (activeView === 'dashboard') return 'Dashboard';
    if (activeView === 'schedule') {
      return subjectFilter === 'All'
        ? 'Study Schedule'
        : `Study Schedule / ${subjectFilter}`;
    }
    return subjectFilter === 'All'
      ? 'Tasks / All Subjects'
      : `Tasks / ${subjectFilter}`;
  };

  return (
    <header className="sticky top-0 z-20 flex items-center justify-between gap-4 border-b border-[#E6E4F0] bg-white/95 px-4 py-3.5 backdrop-blur-sm sm:px-6 lg:px-8">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
          className="lg:hidden inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#E6E4F0] text-[#524E6E] hover:bg-[#F4F2FA] hover:text-[#1E1B3A] transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6D28D9]"
        >
          <Menu className="h-5 w-5" />
        </button>

        <div className="min-w-0">
          <p className="truncate text-sm font-medium text-[#524E6E]">
            StudyMate <span aria-hidden="true">/</span>{' '}
            <span className="text-[#1E1B3A] font-semibold">
              {getBreadcrumb()}
            </span>
          </p>
        </div>
      </div>

      <button
        type="button"
        onClick={onOpenAddModal}
        className="inline-flex items-center gap-2 rounded-lg bg-[#6D28D9] px-4 py-2.5 text-sm font-medium text-white shadow-sm hover:bg-[#5B21B6] active:scale-[0.99] transition-all duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6D28D9]"
      >
        <Plus className="h-4 w-4 shrink-0" />
        <span>Add Task</span>
      </button>
    </header>
  );
};
