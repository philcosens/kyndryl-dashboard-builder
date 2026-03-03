import React from 'react';
import { cn } from '@/lib/utils';

export interface ChatTopic {
  id: string;
  text: string;
  isHighlighted?: boolean;
}

export interface ChatTopicGroup {
  id: string;
  topics: ChatTopic[];
}

interface ChatTopicsListProps {
  title?: string;
  topicGroups?: ChatTopicGroup[];
  onTopicClick?: (topicId: string) => void;
  className?: string;
}

const defaultTopicGroups: ChatTopicGroup[] = [
  {
    id: 'group-1',
    topics: [
      { id: '1', text: "What is GLOBESTAR's MIPS usage?", isHighlighted: true },
      { id: '2', text: 'GLOBESTAR MIPS Usage Summary' },
      { id: '3', text: 'Execution Statistics' },
      { id: '4', text: 'Detailed Job Insights' }
    ]
  },
  {
    id: 'group-2',
    topics: [
      { id: '5', text: 'Give me a visualization of daily trend analysis of this u...', isHighlighted: true },
      { id: '6', text: 'Chart: Daily MIPS Usage' }
    ]
  }
];

export const ChatTopicsList: React.FC<ChatTopicsListProps> = ({
  title = 'Current Chat Topics',
  topicGroups = defaultTopicGroups,
  onTopicClick,
  className
}) => {
  return (
    <div className={cn('bg-white rounded-lg shadow-sm border border-slate-200 overflow-hidden', className)}>
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
        <h2 className="text-2xl font-bold text-slate-900">
          {title}
        </h2>

        {/* Sliders Icon */}
        <button
          className="text-slate-600 hover:text-slate-900 transition-colors"
          aria-label="Settings"
        >
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M3 8H7M7 8C7 9.10457 7.89543 10 9 10C10.1046 10 11 9.10457 11 8C11 6.89543 10.1046 6 9 6C7.89543 6 7 6.89543 7 8ZM17 8H21M3 16H13M17 16H21M17 16C17 17.1046 17.8954 18 19 18C20.1046 18 21 17.1046 21 16C21 14.8954 20.1046 14 19 14C17.8954 14 17 14.8954 17 16Z"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
      </div>

      {/* List Items */}
      <div className="divide-y divide-slate-100">
        {topicGroups.flatMap(group => group.topics).map((topic) => (
          <button
            key={topic.id}
            onClick={() => onTopicClick?.(topic.id)}
            className={cn(
              'w-full text-left px-6 py-4 transition-colors',
              topic.isHighlighted
                ? 'bg-blue-50 text-slate-900'
                : 'bg-white text-slate-700 hover:bg-slate-50'
            )}
          >
            <div className="text-base font-medium">
              {topic.text}
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};
