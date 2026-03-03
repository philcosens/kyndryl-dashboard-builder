import React from 'react';
import { WaveLineChart, WaveLineChartDataPoint } from './WaveLineChart';

interface UsageTrendCardProps {
  title?: string;
  data?: WaveLineChartDataPoint[];
  className?: string;
}

const defaultData: WaveLineChartDataPoint[] = [
  { label: 'Jan 8', value: 55.0 },
  { label: 'Jan 9', value: 55.5 },
  { label: 'Jan 10', value: 55.0 },
  { label: 'Jan 11', value: 55.5 },
  { label: 'Jan 12', value: 55.5 },
  { label: 'Jan 13', value: 55.5 },
  { label: 'Jan 14', value: 55.0 },
  { label: 'Jan 15', value: 55.0 },
  { label: 'Jan 16', value: 55.0 },
  { label: 'Jan 17', value: 55.0 }
];

export const UsageTrendCard: React.FC<UsageTrendCardProps> = ({
  title = 'Usage Trend',
  data = defaultData,
  className
}) => {
  return (
    <div className={`bg-card p-6 md:p-8 rounded-lg border border-border shadow-sm ${className || ''}`}>
      <div className="mb-10 text-center md:text-left">
        <h2 className="text-3xl font-bold text-card-foreground mb-3 tracking-tight">
          {title}
        </h2>
        <p className="text-muted-foreground max-w-2xl text-lg">
          Analysis of resource usage trends over the last 10 days.
        </p>
      </div>

      <WaveLineChart
        data={data}
        height={400}
        color="var(--chart-rotating)"
        showYAxisLabels={false}
        showXAxisLabels={false}
        showGrid={true}
        showAreaFill={false}
      />
    </div>
  );
};
