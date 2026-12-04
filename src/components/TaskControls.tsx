import React from 'react';
import { ArrowUpDown, Filter, Search, X } from 'lucide-react';
import {
  SUBJECTS,
  SortOption,
  StatusFilter,
  SubjectFilter,
} from '../types/task';

interface TaskControlsProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  statusFilter: StatusFilter;
  onStatusFilterChange: (status: StatusFilter) => void;
  subjectFilter: SubjectFilter;
  onSubjectFilterChange: (subject: SubjectFilter) => void;
  sortBy: SortOption;
  onSortChange: (sort: SortOption) => void;
  counts: {
    all: number;
    pending: number;
    completed: number;
  };
}

export const TaskControls: React.FC<TaskControlsProps> = ({
  searchQuery,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
  subjectFilter,
  onSubjectFilterChange,
  sortBy,
  onSortChange,
  counts,
}) => {
  const statusOptions: { id: StatusFilter; label: string; count: number }[] = [
    { id: 'all', label: 'All', count: counts.all },
    { id: 'pending', label: 'Pending', count: counts.pending },
    { id: 'completed', label: 'Completed', count: counts.completed },
  ];

  return (
    <div className="rounded-2xl border border-[#E6E4F0] bg-white p-4 shadow-[0_1px_2px_rgba(30,27,58,0.03)] space-y-4">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        {/* Search Input */}
        <div className="relative flex-1 max-w-md">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B6687]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search tasks by title..."
            aria-label="Search tasks by title"
            className="w-full rounded-lg border border-[#DCD8EB] bg-[#FAF9FE] py-2 pl-9 pr-9 text-sm text-[#1E1B3A] placeholder:text-[#8883A3] focus:border-[#6D28D9] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#DDD6FE] transition-colors"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-[#6B6687] hover:bg-[#EDE9FE] hover:text-[#1E1B3A]"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        {/* Subject Filter & Sort Controls */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <label
              htmlFor="subject-filter"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#524E6E] whitespace-nowrap"
            >
              <Filter className="h-3.5 w-3.5 text-[#6B6687]" />
              <span>Subject</span>
            </label>
            <select
              id="subject-filter"
              value={subjectFilter}
              onChange={(e) =>
                onSubjectFilterChange(e.target.value as SubjectFilter)
              }
              className="rounded-lg border border-[#DCD8EB] bg-[#FAF9FE] px-3 py-2 text-sm text-[#1E1B3A] focus:border-[#6D28D9] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#DDD6FE]"
            >
              <option value="All">All Subjects</option>
              {SUBJECTS.map((subject) => (
                <option key={subject} value={subject}>
                  {subject}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2">
            <label
              htmlFor="sort-tasks"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#524E6E] whitespace-nowrap"
            >
              <ArrowUpDown className="h-3.5 w-3.5 text-[#6B6687]" />
              <span>Sort</span>
            </label>
            <select
              id="sort-tasks"
              value={sortBy}
              onChange={(e) => onSortChange(e.target.value as SortOption)}
              className="rounded-lg border border-[#DCD8EB] bg-[#FAF9FE] px-3 py-2 text-sm text-[#1E1B3A] focus:border-[#6D28D9] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#DDD6FE]"
            >
              <option value="dueDateAsc">Due Date (Earliest)</option>
              <option value="dueDateDesc">Due Date (Latest)</option>
              <option value="priorityDesc">Priority (High to Low)</option>
              <option value="priorityAsc">Priority (Low to High)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Status Segmented Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#ECEAF4] pt-3">
        <div
          role="tablist"
          aria-label="Filter tasks by status"
          className="inline-flex items-center gap-1 rounded-lg bg-[#F3F1FA] p-1"
        >
          {statusOptions.map((option) => {
            const active = statusFilter === option.id;
            return (
              <button
                key={option.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onStatusFilterChange(option.id)}
                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-all duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6D28D9] ${
                  active
                    ? 'bg-white text-[#1E1B3A] shadow-sm'
                    : 'text-[#524E6E] hover:text-[#1E1B3A]'
                }`}
              >
                <span>{option.label}</span>
                <span className="font-mono-tabular text-[#6B6687]">
                  {option.count}
                </span>
              </button>
            );
          })}
        </div>

        {(searchQuery || statusFilter !== 'all' || subjectFilter !== 'All') && (
          <button
            type="button"
            onClick={() => {
              onSearchChange('');
              onStatusFilterChange('all');
              onSubjectFilterChange('All');
            }}
            className="text-xs font-medium text-[#6D28D9] hover:text-[#4C1D95] transition-colors whitespace-nowrap"
          >
            Reset filters
          </button>
        )}
      </div>
    </div>
  );
};
