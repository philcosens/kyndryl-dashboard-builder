import React from 'react';
import { cn } from '@/lib/utils';
import { EquipmentCategory } from './types';

interface GanttLegendProps {
  className?: string;
}

const categories: { type: EquipmentCategory; label: string; colorClass: string }[] = [
  { type: 'rotating', label: 'Rotating Equipment', colorClass: 'bg-chart-rotating' },
  { type: 'static', label: 'Static Equipment', colorClass: 'bg-chart-static' },
  { type: 'instrumentation', label: 'Instrumentation & Electrical', colorClass: 'bg-chart-instrumentation' },
];

export const GanttLegend: React.FC<GanttLegendProps> = ({ className }) => {
  return (
    <div className={cn('flex flex-wrap gap-4 md:gap-8 items-center', className)}>
      {categories.map((cat) => (
        <div key={cat.type} className="flex items-center gap-2">
          <div className={cn('w-3 h-3 rounded-full', cat.colorClass)} />
          <span className="text-sm text-gray-600 font-medium whitespace-nowrap">
            {cat.label}
          </span>
        </div>
      ))}
    </div>
  );
};
