import React from 'react';
import { cn } from '@/lib/utils';
import { GanttTask } from './types';
import { GanttBar } from './GanttBar';

interface GanttRowProps {
  task: GanttTask;
  className?: string;
}

export const GanttRow: React.FC<GanttRowProps> = ({ task, className }) => {
  return (
    <div className={cn('grid grid-cols-1 md:grid-cols-12 gap-2 md:gap-4 items-center py-4 border-b border-border last:border-0', className)}>
      {/* Label Column */}
      <div className="md:col-span-3 lg:col-span-2">
        <span className="text-sm font-medium text-slate-700 block truncate" title={task.label}>
          {task.label}
        </span>
      </div>
      
      {/* Bar Track Column */}
      <div className="md:col-span-9 lg:col-span-10 h-8 relative bg-slate-50 rounded-md overflow-hidden">
        {/* Background grid lines (optional) */}
        <div className="absolute inset-0 grid grid-cols-4 pointer-events-none">
          <div className="border-r border-slate-100 h-full" />
          <div className="border-r border-slate-100 h-full" />
          <div className="border-r border-slate-100 h-full" />
          <div className="h-full" />
        </div>
        
        {/* Render Bars */}
        {task.segments.map((segment) => (
          <GanttBar key={segment.id} segment={segment} />
        ))}
      </div>
    </div>
  );
};
