import React from 'react';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';

export interface ScatterPlotDataPoint {
  x: number;
  y: number;
  label?: string;
}

interface ScatterPlotProps {
  data: ScatterPlotDataPoint[];
  title?: string;
  xAxisLabel?: string;
  yAxisLabel?: string;
  height?: number;
  color?: string;
  className?: string;
}

export const ScatterPlot: React.FC<ScatterPlotProps> = ({
  data,
  title,
  xAxisLabel,
  yAxisLabel,
  height = 300,
  color = '#118DFF',
  className
}) => {
  if (data.length === 0) return null;

  // Calculate min and max for both axes
  const xValues = data.map(d => d.x);
  const yValues = data.map(d => d.y);

  const xMin = Math.min(...xValues);
  const xMax = Math.max(...xValues);
  const yMin = Math.min(...yValues);
  const yMax = Math.max(...yValues);

  // Add padding to ranges
  const xRange = xMax - xMin;
  const yRange = yMax - yMin;

  const xAxisMin = Math.max(0, xMin - xRange * 0.1);
  const xAxisMax = xMax + xRange * 0.1;
  const yAxisMin = Math.max(0, yMin - yRange * 0.1);
  const yAxisMax = yMax + yRange * 0.1;

  // Generate axis steps
  const xStepCount = 4;
  const yStepCount = 6;

  const xStepSize = (xAxisMax - xAxisMin) / xStepCount;
  const yStepSize = (yAxisMax - yAxisMin) / yStepCount;

  const xSteps = Array.from({ length: xStepCount + 1 }, (_, i) =>
    xAxisMin + (xStepSize * i)
  );
  const ySteps = Array.from({ length: yStepCount + 1 }, (_, i) =>
    yAxisMin + (yStepSize * i)
  );

  // Chart dimensions
  const chartWidth = 600;
  const chartHeight = height; // - 80 removed as we manage height via CSS/padding mostly
  const padding = { top: 20, right: 20, bottom: 60, left: 0 }; // left 0 as we use pl-12

  const innerWidth = chartWidth - padding.left - padding.right;
  const innerHeight = chartHeight - padding.top - padding.bottom;

  // Scale functions
  const xScale = (value: number) =>
    ((value - xAxisMin) / (xAxisMax - xAxisMin)) * innerWidth;

  const yScale = (value: number) =>
    innerHeight - ((value - yAxisMin) / (yAxisMax - yAxisMin)) * innerHeight;

  // Format large numbers (e.g., 400000 -> 0.4M)
  const formatValue = (value: number): string => {
    if (value >= 1000000) {
      return `${(value / 1000000).toFixed(1)}M`;
    } else if (value >= 1000) {
      return `${(value / 1000).toFixed(0)}k`;
    }
    return value.toFixed(0);
  };

  // Use CSS variable for color if needed
  const chartColor = color.startsWith('#') && color === '#118DFF' ? 'var(--chart-rotating)' : color;

  return (
    <div className={cn('w-full bg-card p-8 rounded-lg shadow-sm border border-border', className)}>
      {title && (
        <h3 className="text-xl md:text-2xl font-bold text-card-foreground mb-8 tracking-tight">
          {title}
        </h3>
      )}

      <div className="relative">
         {/* Y-axis label */}
         {yAxisLabel && (
          <div
            className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-10 origin-center -rotate-90 text-sm font-medium text-muted-foreground whitespace-nowrap"
            style={{ transformOrigin: 'center' }}
          >
            {yAxisLabel}
          </div>
        )}

        <div className="pl-12">
          <svg
            width="100%"
            height={height}
            viewBox={`0 0 ${chartWidth} ${height}`}
            className="overflow-visible"
          >
            <g transform={`translate(${padding.left}, ${padding.top})`}>
              {/* Horizontal grid lines */}
              {ySteps.map((step, i) => (
                <g key={`grid-y-${i}`}>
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
                    {formatValue(step)}
                  </text>
                </g>
              ))}

              {/* Vertical grid lines */}
              {xSteps.map((step, i) => (
                <line
                  key={`grid-x-${i}`}
                  x1={xScale(step)}
                  y1={0}
                  x2={xScale(step)}
                  y2={innerHeight}
                  stroke="var(--border)"
                  strokeWidth="1"
                />
              ))}

              {/* Data points */}
              {data.map((point, i) => {
                const x = xScale(point.x);
                const y = yScale(point.y);

                return (
                  <g key={`point-${i}`}>
                    <motion.circle
                      cx={x}
                      cy={y}
                      r="8"
                      fill={chartColor}
                      className="cursor-pointer hover:opacity-80 transition-opacity"
                      initial={{ scale: 0, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ duration: 0.4, delay: i * 0.05 }}
                    />
                    {/* Tooltip on hover */}
                    <title>
                      {point.label || `X: ${point.x}, Y: ${formatValue(point.y)}`}
                    </title>
                  </g>
                );
              })}

              {/* X-axis labels */}
              {xSteps.map((step, i) => (
                <text
                  key={`x-label-${i}`}
                  x={xScale(step)}
                  y={innerHeight + 30}
                  textAnchor="middle"
                  className="text-sm font-medium fill-muted-foreground"
                  style={{ fontFamily: 'var(--font-sans)' }}
                >
                  {formatValue(step)}
                </text>
              ))}

              {/* X-axis label */}
              {xAxisLabel && (
                <text
                  x={innerWidth / 2}
                  y={innerHeight + 60}
                  textAnchor="middle"
                  className="text-sm font-medium fill-muted-foreground"
                  style={{ fontFamily: 'var(--font-sans)' }}
                >
                  {xAxisLabel}
                </text>
              )}
            </g>
          </svg>
        </div>
      </div>
    </div>
  );
};
