import React from 'react';
import { cn } from '@/lib/utils';
import { DonutChartData } from './types';

interface DonutChartProps {
  data: DonutChartData;
  size?: number; // Diameter in pixels
  strokeWidth?: number;
  className?: string;
}

export const DonutChart: React.FC<DonutChartProps> = ({
  data,
  size = 280,
  strokeWidth = 40,
  className,
}) => {
  const { percentage, label = 'Complete' } = data;
  
  // Calculate SVG circle properties
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;
  
  const center = size / 2;

  return (
    <div className={cn('relative inline-flex items-center justify-center', className)}>
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="transform -rotate-90"
      >
        {/* Background ring (gray - incomplete portion) */}
        <circle
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          stroke="#9CA3AF"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
        />
        
        {/* Foreground ring (blue - complete portion) */}
        <circle
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          stroke="var(--chart-rotating)"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          className="transition-all duration-1000 ease-out"
        />
      </svg>
      
      {/* Center text */}
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <div className="text-6xl font-bold text-slate-900 leading-none">
          {Math.round(percentage)}%
        </div>
        <div className="text-lg text-slate-500 mt-2 font-medium">
          {label}
        </div>
      </div>
    </div>
  );
};
