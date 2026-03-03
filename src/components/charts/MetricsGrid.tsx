import React from 'react';
import { cn } from '@/lib/utils';
import { MetricCard } from '@/components/ui/atoms/MetricCard';

interface Metric {
  id: string;
  label: string;
  value: string;
  change?: string;
  trend?: 'up' | 'down' | 'neutral';
}

interface MetricsGridProps {
  metrics: Metric[];
  className?: string;
}

export const MetricsGrid: React.FC<MetricsGridProps> = ({ 
  metrics,
  className 
}) => {
  return (
    <div className={cn(
      'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8',
      className
    )}>
      {metrics.map((metric) => (
        <MetricCard
          key={metric.id}
          label={metric.label}
          value={metric.value}
          change={metric.change}
          trend={metric.trend}
        />
      ))}
    </div>
  );
};
