import React, { useState } from 'react';
import { cn } from '@/lib/utils';

export interface PromptSuggestion {
  id: string;
  text: string;
  icon: React.ReactNode;
}

interface PromptSuggestionGridProps {
  suggestions?: PromptSuggestion[];
  selectedId?: string;
  onSelect?: (id: string) => void;
  className?: string;
}

const defaultSuggestions: PromptSuggestion[] = [
  {
    id: '1',
    text: "What is GLOBESTAR's MIPS usage?",
    icon: (
      <svg width="48" height="48" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <mask id="mask0_5060_12447" style={{ maskType: 'alpha' }} maskUnits="userSpaceOnUse" x="0" y="0" width="24" height="24">
          <rect width="24" height="24" fill="#D9D9D9"/>
        </mask>
        <g mask="url(#mask0_5060_12447)">
          <path d="M5 21C4.45 21 3.97917 20.8042 3.5875 20.4125C3.19583 20.0208 3 19.55 3 19V5C3 4.45 3.19583 3.97917 3.5875 3.5875C3.97917 3.19583 4.45 3 5 3H19C19.55 3 20.0208 3.19583 20.4125 3.5875C20.8042 3.97917 21 4.45 21 5V19C21 19.55 20.8042 20.0208 20.4125 20.4125C20.0208 20.8042 19.55 21 19 21H5ZM5 8.325H19V5H5V8.325ZM5 13.675H19V10.325H5V13.675ZM5 19H19V15.675H5V19ZM6 7.65V5.65H8V7.65H6ZM6 13V11H8V13H6ZM6 18.35V16.35H8V18.35H6Z" fill="currentColor"/>
        </g>
      </svg>
    )
  },
  {
    id: '2',
    text: 'Show me GLOBESTAR transaction volume by hour.',
    icon: (
      <svg width="48" height="48" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <mask id="mask0_5060_12465" style={{ maskType: 'alpha' }} maskUnits="userSpaceOnUse" x="0" y="0" width="24" height="24">
          <rect width="24" height="24" fill="#D9D9D9"/>
        </mask>
        <g mask="url(#mask0_5060_12465)">
          <path d="M14.55 16.55L11 13V8H13V12.175L15.95 15.125L14.55 16.55ZM11 6V4H13V6H11ZM18 13V11H20V13H18ZM11 20V18H13V20H11ZM4 13V11H6V13H4ZM12 22C10.6167 22 9.31667 21.7375 8.1 21.2125C6.88333 20.6875 5.825 19.975 4.925 19.075C4.025 18.175 3.3125 17.1167 2.7875 15.9C2.2625 14.6833 2 13.3833 2 12C2 10.6167 2.2625 9.31667 2.7875 8.1C3.3125 6.88333 4.025 5.825 4.925 4.925C5.825 4.025 6.88333 3.3125 8.1 2.7875C9.31667 2.2625 10.6167 2 12 2C13.3833 2 14.6833 2.2625 15.9 2.7875C17.1167 3.3125 18.175 4.025 19.075 4.925C19.975 5.825 20.6875 6.88333 21.2125 8.1C21.7375 9.31667 22 10.6167 22 12C22 13.3833 21.7375 14.6833 21.2125 15.9C20.6875 17.1167 19.975 18.175 19.075 19.075C18.175 19.975 17.1167 20.6875 15.9 21.2125C14.6833 21.7375 13.3833 22 12 22ZM12 20C14.2333 20 16.125 19.225 17.675 17.675C19.225 16.125 20 14.2333 20 12C20 9.76667 19.225 7.875 17.675 6.325C16.125 4.775 14.2333 4 12 4C9.76667 4 7.875 4.775 6.325 6.325C4.775 7.875 4 9.76667 4 12C4 14.2333 4.775 16.125 6.325 17.675C7.875 19.225 9.76667 20 12 20Z" fill="currentColor"/>
        </g>
      </svg>
    )
  },
  {
    id: '3',
    text: "Show me LOYALTY's top transactions by CPU.",
    icon: (
      <svg width="48" height="48" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <mask id="mask0_5060_12513" style={{ maskType: 'alpha' }} maskUnits="userSpaceOnUse" x="0" y="0" width="24" height="24">
          <rect width="24" height="24" fill="#D9D9D9"/>
        </mask>
        <g mask="url(#mask0_5060_12513)">
          <path d="M9 15V9H15V15H9ZM11 13H13V11H11V13ZM9 21V19H7C6.45 19 5.97917 18.8042 5.5875 18.4125C5.19583 18.0208 5 17.55 5 17V15H3V13H5V11H3V9H5V7C5 6.45 5.19583 5.97917 5.5875 5.5875C5.97917 5.19583 6.45 5 7 5H9V3H11V5H13V3H15V5H17C17.55 5 18.0208 5.19583 18.4125 5.5875C18.8042 5.97917 19 6.45 19 7V9H21V11H19V13H21V15H19V17C19 17.55 18.8042 18.0208 18.4125 18.4125C18.0208 18.8042 17.55 19 17 19H15V21H13V19H11V21H9ZM17 17V7H7V17H17Z" fill="currentColor"/>
        </g>
      </svg>
    )
  },
  {
    id: '4',
    text: 'Which LOYALTY batch jobs use the most memory?',
    icon: (
      <svg width="48" height="48" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <mask id="mask0_5060_12501" style={{ maskType: 'alpha' }} maskUnits="userSpaceOnUse" x="0" y="0" width="24" height="24">
          <rect width="24" height="24" fill="#D9D9D9"/>
        </mask>
        <g mask="url(#mask0_5060_12501)">
          <path d="M4 17H20V11H4V17ZM17 15.5C17.4167 15.5 17.7708 15.3542 18.0625 15.0625C18.3542 14.7708 18.5 14.4167 18.5 14C18.5 13.5833 18.3542 13.2292 18.0625 12.9375C17.7708 12.6458 17.4167 12.5 17 12.5C16.5833 12.5 16.2292 12.6458 15.9375 12.9375C15.6458 13.2292 15.5 13.5833 15.5 14C15.5 14.4167 15.6458 14.7708 15.9375 15.0625C16.2292 15.3542 16.5833 15.5 17 15.5ZM22 9H19.175L17.175 7H6.825L4.825 9H2L5.425 5.575C5.60833 5.39167 5.82083 5.25 6.0625 5.15C6.30417 5.05 6.55833 5 6.825 5H17.175C17.4417 5 17.6958 5.05 17.9375 5.15C18.1792 5.25 18.3917 5.39167 18.575 5.575L22 9ZM4 19C3.45 19 2.97917 18.8042 2.5875 18.4125C2.19583 18.0208 2 17.55 2 17V9H22V17C22 17.55 21.8042 18.0208 21.4125 18.4125C21.0208 18.8042 20.55 19 20 19H4Z" fill="currentColor"/>
        </g>
      </svg>
    )
  },
  {
    id: '5',
    text: 'Compare LOYALTY to GNA/GlobeStar/EMM.',
    icon: (
      <svg width="48" height="48" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <mask id="mask0_5060_12477" style={{ maskType: 'alpha' }} maskUnits="userSpaceOnUse" x="0" y="0" width="24" height="24">
          <rect width="24" height="24" fill="#D9D9D9"/>
        </mask>
        <g mask="url(#mask0_5060_12477)">
          <path d="M10 23V21H5C4.45 21 3.97917 20.8042 3.5875 20.4125C3.19583 20.0208 3 19.55 3 19V5C3 4.45 3.19583 3.97917 3.5875 3.5875C3.97917 3.19583 4.45 3 5 3H10V1H12V23H10ZM5 19H10V17H7V15H10V13H7V11H10V9H7V7H10V5H5V19ZM14 5V3H19C19.55 3 20.0208 3.19583 20.4125 3.5875C20.8042 3.97917 21 4.45 21 5V19C21 19.55 20.8042 20.0208 20.4125 20.4125C20.0208 20.8042 19.55 21 19 21H14V19H19V5H14ZM14 13V11H17V13H14ZM14 9V7H17V9H14Z" fill="currentColor"/>
        </g>
      </svg>
    )
  },
  {
    id: '6',
    text: 'Generate a performance summary for all applications.',
    icon: (
      <svg width="48" height="48" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <mask id="mask0_5060_12471" style={{ maskType: 'alpha' }} maskUnits="userSpaceOnUse" x="0" y="0" width="24" height="24">
          <rect width="24" height="24" fill="#D9D9D9"/>
        </mask>
        <g mask="url(#mask0_5060_12471)">
          <path d="M2 21V19H22V21H2ZM3 18V11H6V18H3ZM8 18V6H11V18H8ZM13 18V9H16V18H13ZM18 18V3H21V18H18Z" fill="currentColor"/>
        </g>
      </svg>
    )
  }
];

export const PromptSuggestionGrid: React.FC<PromptSuggestionGridProps> = ({
  suggestions = defaultSuggestions,
  selectedId,
  onSelect,
  className
}) => {
  const [internalSelectedId, setInternalSelectedId] = useState<string | undefined>(selectedId || '1');

  const handleSelect = (id: string) => {
    setInternalSelectedId(id);
    onSelect?.(id);
  };

  const activeSelectedId = selectedId !== undefined ? selectedId : internalSelectedId;

  return (
    <div className={cn('w-full', className)}>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
        {suggestions.map((suggestion) => {
          const isSelected = activeSelectedId === suggestion.id;

          return (
            <button
              key={suggestion.id}
              onClick={() => handleSelect(suggestion.id)}
              className={cn(
                'p-6 md:p-8 rounded-2xl border-2 transition-all duration-200',
                'text-left flex flex-col gap-4 min-h-[180px] md:min-h-[200px]',
                isSelected
                  ? 'bg-blue-50 border-blue-200 hover:bg-blue-100'
                  : 'bg-card border-border hover:border-blue-600 hover:shadow-sm'
              )}
            >
              {/* Icon */}
              <div
                className={cn(
                  'w-12 h-12 md:w-14 md:h-14 flex items-center justify-center',
                  isSelected ? 'text-blue-600' : 'text-blue-600'
                )}
              >
                {suggestion.icon}
              </div>

              {/* Text */}
              <p className={cn(
                'text-base md:text-lg font-normal leading-relaxed',
                isSelected ? 'text-slate-900' : 'text-card-foreground'
              )}>
                {suggestion.text}
              </p>
            </button>
          );
        })}
      </div>
    </div>
  );
};
