import React, { useState } from 'react';
import { cn } from '@/lib/utils';

interface CollapsibleSectionHeaderProps {
  title: string;
  subtitle?: string;
  rightLabel?: string;
  rightValue?: string;
  defaultExpanded?: boolean;
  onToggle?: (isExpanded: boolean) => void;
  children?: React.ReactNode;
  className?: string;
}

const ChevronIcon: React.FC<{ isExpanded: boolean }> = ({ isExpanded }) => (
  <svg 
    width="20" 
    height="20" 
    viewBox="0 0 20 20" 
    fill="none"
    className={cn(
      'transition-transform duration-200 text-slate-600',
      isExpanded && 'rotate-180'
    )}
  >
    <path 
      d="M5 7.5L10 12.5L15 7.5" 
      stroke="currentColor" 
      strokeWidth="2" 
      strokeLinecap="round" 
      strokeLinejoin="round"
    />
  </svg>
);

export const CollapsibleSectionHeader: React.FC<CollapsibleSectionHeaderProps> = ({ 
  title,
  subtitle,
  rightLabel,
  rightValue,
  defaultExpanded = true,
  onToggle,
  children,
  className 
}) => {
  const [isExpanded, setIsExpanded] = useState(defaultExpanded);

  const handleToggle = () => {
    const newState = !isExpanded;
    setIsExpanded(newState);
    onToggle?.(newState);
  };

  return (
    <div className={cn('w-full', className)}>
      <button
        onClick={handleToggle}
        className="w-full flex items-center justify-between px-6 py-4 transition-colors border-b border-slate-200"
        style={{ backgroundColor: 'var(--header-bg, #f8fafc)' }}
      >
        <div className="flex items-center gap-3">
          <ChevronIcon isExpanded={isExpanded} />
          <div className="flex items-baseline gap-2">
            <span className="text-lg md:text-xl font-semibold text-slate-900">
              {title}
            </span>
            {subtitle && (
              <span className="text-sm md:text-base text-slate-500">
                {subtitle}
              </span>
            )}
          </div>
        </div>
        
        {(rightLabel || rightValue) && (
          <div className="flex items-baseline gap-2">
            {rightLabel && (
              <span className="text-sm md:text-base text-slate-900 font-medium">
                {rightLabel}
              </span>
            )}
            {rightValue && (
              <span
                className="text-lg md:text-2xl font-bold"
                style={{ color: 'var(--highlight-color, #059669)' }}
              >
                {rightValue}
              </span>
            )}
          </div>
        )}
      </button>
      
      {isExpanded && children && (
        <div className="transition-all duration-200">
          {children}
        </div>
      )}
    </div>
  );
};
