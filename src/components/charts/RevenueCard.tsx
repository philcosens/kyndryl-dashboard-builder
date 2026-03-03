import React from 'react';
import { MultiSegmentDonutChart, DonutSegment } from './MultiSegmentDonutChart';

interface RevenueCardProps {
  title?: string;
  segments?: DonutSegment[];
  centerValue?: string;
  centerLabel?: string;
  className?: string;
}

const defaultSegments: DonutSegment[] = [
  { value: 3.8, color: 'var(--chart-rotating)', label: 'Electronics' },
  { value: 1.9, color: 'var(--chart-static)', label: 'Clothing' }
];

export const RevenueCard: React.FC<RevenueCardProps> = ({
  title = 'Revenue',
  segments = defaultSegments,
  centerValue = '$5.7M',
  centerLabel = 'Revenue',
  className
}) => {
  return (
    <div className={`bg-card p-6 md:p-8 rounded-lg border border-border shadow-sm ${className || ''}`}>
      <div className="mb-10 text-center md:text-left">
        <h2 className="text-3xl font-bold text-card-foreground mb-3 tracking-tight">
          {title}
        </h2>
        <p className="text-muted-foreground max-w-2xl text-lg">
          Breakdown of revenue streams by category.
        </p>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap items-center gap-6 mb-8">
        {segments.map((segment, index) => (
          <div key={index} className="flex items-center gap-2">
            <div
              className="w-4 h-4 rounded-full flex-shrink-0"
              style={{ backgroundColor: segment.color }}
            />
            <span className="text-base md:text-lg text-muted-foreground font-normal">
              {segment.label}
            </span>
          </div>
        ))}
      </div>

      {/* Chart */}
      <div className="flex justify-center py-8">
        <MultiSegmentDonutChart
          segments={segments}
          centerValue={centerValue}
          centerLabel={centerLabel}
          size={320}
          strokeWidth={50}
        />
      </div>
    </div>
  );
};
