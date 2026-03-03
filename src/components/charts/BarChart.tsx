import React from 'react';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';

interface BarChartData {
  label: string;
  value: number;
}

interface BarChartProps {
  title: string;
  data: BarChartData[];
  yAxisLabel?: string;
  maxValue?: number;
  className?: string;
}

export const BarChart: React.FC<BarChartProps> = ({ 
  title,
  data,
  yAxisLabel = 'Value',
  maxValue,
  className 
}) => {
  const computedMaxValue = maxValue || Math.max(...data.map(d => d.value));
  const yAxisSteps = 5;
  const yAxisValues = Array.from({ length: yAxisSteps }, (_, i) => 
    Math.round((computedMaxValue / (yAxisSteps - 1)) * i / 1000) * 1000
  );

  return (
    <div className={cn('w-full bg-card p-8 rounded-lg shadow-sm border border-border', className)}>
      <h3 className="text-xl md:text-2xl font-bold text-card-foreground mb-8 tracking-tight">
        {title}
      </h3>

      <div className="relative">
        {/* Y-axis label */}
        <div
          className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-12 origin-center -rotate-90 text-sm font-medium text-muted-foreground whitespace-nowrap"
          style={{ transformOrigin: 'center' }}
        >
          {yAxisLabel}
        </div>

        {/* Chart area */}
        <div className="flex gap-2 pl-12">
          {/* Y-axis */}
          <div className="flex flex-col justify-between h-80 py-2">
            {yAxisValues.reverse().map((value, index) => (
              <div key={index} className="text-sm text-muted-foreground">
                {value >= 1000 ? `${value / 1000}k` : value}
              </div>
            ))}
          </div>

          {/* Bars container */}
          <div className="flex-1 flex items-end justify-around gap-4 h-80 border-l border-b border-border px-4 pb-2">
            {data.map((item, index) => {
              const heightPercentage = (item.value / computedMaxValue) * 100;

              return (
                <div key={index} className="flex flex-col items-center flex-1 max-w-32">
                  <div className="w-full flex items-end h-full">
                    <motion.div
                      className="w-full hover:opacity-80 rounded-t-md"
                      style={{ backgroundColor: 'var(--bar-fill, #118DFF)' }}
                      initial={{ height: 0 }}
                      animate={{ height: `${heightPercentage}%` }}
                      transition={{ duration: 0.8, ease: "easeOut", delay: index * 0.1 }}
                      title={`${item.label}: ${item.value.toLocaleString()}`}
                    />
                  </div>
                  <div className="mt-3 text-sm md:text-base text-muted-foreground font-medium text-center">
                    {item.label}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
