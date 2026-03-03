import React from 'react';
import { cn } from '@/lib/utils';
import { DonutChart } from './DonutChart';
import { DonutChartData } from './types';

interface ImpactStatsCardProps {
  title: string;
  description?: string;
  chartData: DonutChartData;
  className?: string;
}

export const ImpactStatsCard: React.FC<ImpactStatsCardProps> = ({
  title,
  description,
  chartData,
  className,
}) => {
  return (
    <div
      className={cn('p-8 rounded-lg shadow-sm border border-slate-200 transition-colors', className)}
      style={{ backgroundColor: 'var(--card-bg, #ffffff)' }}
    >
      <h3
        className="text-2xl font-bold mb-8 tracking-tight"
        style={{ color: 'var(--card-title-color, #0f172a)' }}
      >
        {title}
      </h3>
      
      <div className="flex flex-col items-center mb-6">
        <DonutChart data={chartData} />
      </div>
      
      {description && (
        <p className="text-slate-700 text-base leading-relaxed text-center max-w-xl mx-auto">
          {description}
        </p>
      )}
    </div>
  );
};
