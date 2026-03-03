import React from 'react';
import { cn } from '@/lib/utils';
import { BarSegment, EquipmentCategory } from './types';

interface GanttBarProps {
  segment: BarSegment;
  className?: string;
}

const colorMap: Record<EquipmentCategory, string> = {
  rotating: 'bg-chart-rotating',
  static: 'bg-chart-static',
  instrumentation: 'bg-chart-instrumentation'
};

export const GanttBar: React.FC<GanttBarProps> = ({ segment, className }) => {
  return (
    <div
      className={cn(
        'absolute top-0 bottom-0 h-full rounded-sm transition-all duration-300 hover:opacity-90',
        colorMap[segment.category],
        className
      )}
      style={{
        left: `${segment.startPercent}%`,
        width: `${segment.widthPercent}%`
      }}
      title={`${segment.category}: ${segment.widthPercent}% duration`}
    />
  );
};
