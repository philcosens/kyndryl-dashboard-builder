import React from 'react';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';

export interface LineChartDataPoint {
  label: string;
  value: number;
}

interface LineChartProps {
  data: LineChartDataPoint[];
  title?: string;
  yAxisLabel?: string;
  xAxisSubLabel?: string;
  height?: number;
  color?: string;
}

export const LineChart: React.FC<LineChartProps> = ({
  data,
  title,
  yAxisLabel,
  xAxisSubLabel,
  height = 300,
  color = '#118DFF'
}) => {
  if (data.length === 0) return null;

  // Calculate min and max for Y-axis
  const values = data.map(d => d.value);
  const minValue = Math.min(...values);
  const maxValue = Math.max(...values);
  
  // Add padding to the range
  const range = maxValue - minValue;
  const yMin = Math.max(0, minValue - range * 0.1);
  const yMax = maxValue + range * 0.1;

  // Generate Y-axis steps
  const stepCount = 6;
  const stepSize = (yMax - yMin) / stepCount;
  const ySteps = Array.from({ length: stepCount + 1 }, (_, i) =>
    yMin + (stepSize * i)
  );

  // Chart dimensions
  const chartWidth = 600;
  const chartHeight = height - 100;
  const padding = { top: 20, right: 20, bottom: 60, left: 70 };

  const innerWidth = chartWidth - padding.left - padding.right;
  const innerHeight = chartHeight - padding.top - padding.bottom;

  // Scale functions
  const xScale = (index: number) =>
    (index / (data.length - 1)) * innerWidth;

  const yScale = (value: number) =>
    innerHeight - ((value - yMin) / (yMax - yMin)) * innerHeight;

  // Generate path
  const pathData = data
    .map((point, i) => {
      const x = xScale(i);
      const y = yScale(point.value);
      return `${i === 0 ? 'M' : 'L'} ${x} ${y}`;
    })
    .join(' ');

  // Use CSS variable for color if not provided or provided as hex
  const chartColor = color.startsWith('#') && color === '#118DFF' ? 'var(--chart-rotating)' : color;

  return (
    <div className={cn('w-full bg-card p-8 rounded-lg shadow-sm border border-border')}>
      {title && (
        <h3 className="text-xl md:text-2xl font-bold text-card-foreground mb-8 tracking-tight">
          {title}
        </h3>
      )}

      <div className="relative">
        {/* Y-axis label */}
        {yAxisLabel && (
          <div
            className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-12 origin-center -rotate-90 text-sm font-medium text-muted-foreground whitespace-nowrap"
            style={{ transformOrigin: 'center' }}
          >
            {yAxisLabel}
          </div>
        )}

        {/* Chart area */}
        <div className="pl-12">
          <svg
            width="100%"
            height={height}
            viewBox={`0 0 ${chartWidth} ${height}`}
            className="overflow-visible"
          >
            <g transform={`translate(0, ${padding.top})`}>
              {/* Horizontal grid lines and Y-axis labels */}
              {ySteps.map((step, i) => (
                <g key={`grid-${i}`}>
                  <line
                    x1={0}
                    y1={yScale(step)}
                    x2={innerWidth}
                    y2={yScale(step)}
                    stroke="var(--border)"
                    strokeWidth="1"
                  />
                  <text
                    x={-10}
                    y={yScale(step)}
                    textAnchor="end"
                    dominantBaseline="middle"
                    className="text-sm fill-muted-foreground"
                    style={{ fontFamily: 'var(--font-sans)' }}
                  >
                    {step.toFixed(1)}
                  </text>
                </g>
              ))}

              {/* Line path */}
              <motion.path
                d={pathData}
                fill="none"
                stroke={chartColor}
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 1.5, ease: "easeInOut" }}
              />

              {/* Data points */}
              {data.map((point, i) => {
                const x = xScale(i);
                const y = yScale(point.value);

                return (
                  <g key={`point-${i}`}>
                    <motion.circle
                      cx={x}
                      cy={y}
                      r="6"
                      fill={chartColor}
                      className="cursor-pointer hover:r-8 transition-all"
                      initial={{ scale: 0, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ duration: 0.3, delay: 1 + (i * 0.1) }}
                    />
                    <title>{`${point.label}: ${point.value}`}</title>
                  </g>
                );
              })}

              {/* X-axis labels */}
              {data.map((point, i) => (
                <text
                  key={`x-label-${i}`}
                  x={xScale(i)}
                  y={innerHeight + 30}
                  textAnchor="middle"
                  className="text-sm font-medium fill-muted-foreground"
                  style={{ fontFamily: 'var(--font-sans)' }}
                >
                  {point.label}
                </text>
              ))}
            </g>
          </svg>
        </div>
      </div>
    </div>
  );
};
