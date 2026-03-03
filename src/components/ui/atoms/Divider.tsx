import React from 'react';
import { cn } from '@/lib/utils';

interface DividerProps {
  orientation?: 'horizontal' | 'vertical';
  className?: string;
}

export const Divider: React.FC<DividerProps> = ({ 
  orientation = 'horizontal',
  className 
}) => {
  return (
    <div 
      className={cn(
        'bg-slate-200',
        orientation === 'horizontal' ? 'w-full h-px' : 'h-full w-px',
        className
      )}
      role="separator"
      aria-orientation={orientation}
    />
  );
};
