import React from 'react';
import { LineChart, LineChartDataPoint } from './LineChart';

interface DailyMipsUsageCardProps {
  className?: string;
  data?: LineChartDataPoint[];
}

const defaultData: LineChartDataPoint[] = [
  { label: 'Jan 8', value: 55350 },
  { label: 'Jan 9', value: 55370 },
  { label: 'Jan 10', value: 55300 },
  { label: 'Jan 11', value: 55390 },
  { label: 'Jan 12', value: 55330 },
  { label: 'Jan 13', value: 55200 },
  { label: 'Jan 14', value: 55250 },
  { label: 'Jan 15', value: 55360 },
  { label: 'Jan 16', value: 55440 },
  { label: 'Jan 17', value: 55500 }
];

export const DailyMipsUsageCard: React.FC<DailyMipsUsageCardProps> = ({ 
  className,
  data = defaultData
}) => {
  return (
    <div className={`bg-card p-6 rounded-lg border border-border shadow-sm ${className || ''}`}>
      <div className="mb-10 text-center md:text-left">
        <h2 className="text-3xl font-bold text-card-foreground mb-3 tracking-tight">
          Daily MIPS Usage
        </h2>
        <p className="text-muted-foreground max-w-2xl text-lg">
          Visualization of daily MIPS usage trends over time.
        </p>
      </div>

      <LineChart
        data={data}
        yAxisLabel="Total MIPS"
        xAxisSubLabel="Date"
        height={400}
        color="var(--chart-rotating)"
      />
    </div>
  );
};
