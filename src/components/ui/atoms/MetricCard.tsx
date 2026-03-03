import React from 'react';
import { cn } from '@/lib/utils';

interface MetricCardProps {
  label: string;
  value: string;
  change?: string;
  trend?: 'up' | 'down' | 'neutral';
  className?: string;
}

const TrendIcon: React.FC<{ trend: 'up' | 'down' | 'neutral' }> = ({ trend }) => {
  if (trend === 'neutral') return null;
  
  return (
    <svg 
      width="12" 
      height="12" 
      viewBox="0 0 12 12" 
      fill="none" 
      className={cn(
        trend === 'down' && 'rotate-180'
      )}
    >
      <path 
        d="M6 2L6 10M6 2L3 5M6 2L9 5" 
        stroke="currentColor" 
        strokeWidth="1.5" 
        strokeLinecap="round" 
        strokeLinejoin="round"
      />
    </svg>
  );
};

export const MetricCard: React.FC<MetricCardProps> = ({ 
  label,
  value,
  change,
  trend = 'neutral',
  className 
}) => {
  return (
    <div className={cn('flex flex-col gap-2', className)}>
      <div className="text-slate-600 text-sm font-normal">
        {label}
      </div>
      <div className="flex items-center gap-2">
        <div className="text-slate-900 text-2xl md:text-3xl font-bold tracking-tight">
          {value}
        </div>
        {change && (
          <div className={cn(
            'flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium',
            trend === 'up' && 'bg-emerald-50 text-emerald-700',
            trend === 'down' && 'bg-red-50 text-red-700',
            trend === 'neutral' && 'bg-slate-50 text-slate-700'
          )}>
            <TrendIcon trend={trend} />
            {change}
          </div>
        )}
      </div>
    </div>
  );
};
