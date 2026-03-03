import React, { useState } from 'react';
import { cn } from '@/lib/utils';

export interface ChatHistoryItem {
  id: string;
  title: string;
}

export interface ChatHistorySection {
  id: string;
  label: string;
  items: ChatHistoryItem[];
}

interface PromptLibraryDropdownProps {
  isOpen: boolean;
  onClose: () => void;
  sections?: ChatHistorySection[];
  onItemSelect?: (itemId: string) => void;
  className?: string;
}

const defaultSections: ChatHistorySection[] = [
  {
    id: 'yesterday',
    label: 'Yesterday',
    items: [
      { id: '1', title: 'Mainframe Telemetry Key Metrics' }
    ]
  },
  {
    id: 'last-7-days',
    label: 'Last 7 Days',
    items: [
      { id: '2', title: 'MIPS Consumption' },
      { id: '3', title: 'Batch Job Failure Rate' }
    ]
  },
  {
    id: 'last-30-days',
    label: 'Last 30 Days',
    items: [
      { id: '4', title: 'Dependencies Between Batch Jobs and external applications' },
      { id: '5', title: 'Data Integration Demand Projection' }
    ]
  }
];

export const PromptLibraryDropdown: React.FC<PromptLibraryDropdownProps> = ({
  isOpen,
  onClose,
  sections = defaultSections,
  onItemSelect,
  className
}) => {
  const [searchQuery, setSearchQuery] = useState('');

  if (!isOpen) return null;

  const handleItemClick = (itemId: string) => {
    onItemSelect?.(itemId);
    onClose();
  };

  // Filter sections based on search query
  const filteredSections = sections.map(section => ({
    ...section,
    items: section.items.filter(item =>
      item.title.toLowerCase().includes(searchQuery.toLowerCase())
    )
  })).filter(section => section.items.length > 0);

  return (
    <>
      {/* Backdrop for click-outside */}
      <div
        className="fixed inset-0 z-40 bg-transparent"
        onClick={onClose}
      />

      {/* Dropdown/Popover */}
      <div className={cn(
        'absolute top-full left-0 mt-2',
        'w-full md:max-w-md lg:max-w-lg', // Limit width
        'max-h-[600px] overflow-hidden flex flex-col',
        'bg-white rounded-lg shadow-xl border border-slate-200 z-50',
        'animate-in fade-in zoom-in-95 duration-200', // Add entrance animation
        className
      )}>
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-white">
          <h2 className="text-xl font-bold text-slate-900">
            Prompt Library
          </h2>
          <button
            onClick={onClose}
            className="text-slate-500 hover:text-slate-900 transition-colors"
            aria-label="Close"
          >
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M18 6L6 18M6 6L18 18"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        </div>

        {/* Search Bar */}
        <div className="px-6 py-3 border-b border-slate-100 bg-slate-50/50">
          <div className="relative">
            <svg
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <circle cx="11" cy="11" r="8" stroke="currentColor" strokeWidth="2" />
              <path d="M21 21L16.65 16.65" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
            <input
              type="text"
              placeholder="Search library..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-md text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
              autoFocus
            />
          </div>
        </div>

        {/* Content */}
        <div className="overflow-y-auto flex-1 bg-white">
          {filteredSections.length > 0 ? (
            <div className="divide-y divide-slate-100">
              {filteredSections.map((section) => (
                <div key={section.id}>
                  {/* Section Label (Sticky) */}
                  <div className="px-6 py-2 bg-slate-50 text-xs font-semibold text-slate-500 uppercase tracking-wider sticky top-0 border-b border-slate-100">
                    {section.label}
                  </div>

                  {/* Section Items */}
                  <div className="divide-y divide-slate-100">
                    {section.items.map((item) => (
                      <button
                        key={item.id}
                        onClick={() => handleItemClick(item.id)}
                        className="w-full text-left px-6 py-3 text-sm md:text-base font-medium text-slate-700 hover:bg-blue-50 hover:text-slate-900 transition-colors"
                      >
                        {item.title}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 text-slate-500 text-sm">
              No prompts found matching "{searchQuery}"
            </div>
          )}
        </div>
      </div>
    </>
  );
};
