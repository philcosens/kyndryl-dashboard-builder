import React from 'react';
import { cn } from '@/lib/utils';

interface PriorityBadgeProps {
  priority: 'high' | 'medium' | 'low';
  className?: string;
}

export const PriorityBadge: React.FC<PriorityBadgeProps> = ({ 
  priority,
  className 
}) => {
  const variants = {
    high: 'bg-red-100 text-red-700',
    medium: 'bg-yellow-100 text-yellow-700',
    low: 'bg-blue-100 text-blue-700'
  };

  const labels = {
    high: 'High Priority',
    medium: 'Medium Priority',
    low: 'Low Priority'
  };

  return (
    <span 
      className={cn(
        'inline-flex items-center px-4 py-2 rounded-full text-sm font-semibold',
        variants[priority],
        className
      )}
    >
      {labels[priority]}
    </span>
  );
};
