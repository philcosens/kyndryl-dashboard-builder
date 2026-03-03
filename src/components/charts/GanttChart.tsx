import React from 'react';
import { cn } from '@/lib/utils';
import { GanttChartData } from './types';
import { GanttLegend } from './GanttLegend';
import { GanttRow } from './GanttRow';

interface GanttChartProps {
  data: GanttChartData;
  className?: string;
}

export const GanttChart: React.FC<GanttChartProps> = ({ data, className }) => {
  return (
    <div className={cn('w-full bg-white p-4 md:p-6 lg:p-8 rounded-xl shadow-sm border border-slate-100', className)}>
      {/* Header / Legend */}
      <div className="mb-6 md:mb-8">
        <GanttLegend />
      </div>

      {/* Chart Content */}
      <div className="flex flex-col">
        {/* Rows */}
        <div className="divide-y divide-slate-100 border-t border-slate-100">
          {data.tasks.map((task) => (
            <GanttRow key={task.id} task={task} />
          ))}
        </div>

        {/* X-Axis Labels */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-2 md:gap-4 mt-2 pt-3">
          {/* Spacer to match Label Column */}
          <div className="hidden md:block md:col-span-3 lg:col-span-2"></div>
          
          {/* Labels Container */}
          <div className="md:col-span-9 lg:col-span-10 relative">
             <div className="flex justify-between w-full text-xs font-medium text-slate-400 uppercase tracking-wider">
               {data.timelineLabels.map((label, index) => (
                 <span key={index} className="transform -translate-x-1/2 first:translate-x-0 last:translate-x-0">
                   {label}
                 </span>
               ))}
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};
