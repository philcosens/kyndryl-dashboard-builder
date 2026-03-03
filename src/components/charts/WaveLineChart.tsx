import React from 'react';
import { motion } from 'framer-motion';

export interface WaveLineChartDataPoint {
  label: string;
  value: number;
}

interface WaveLineChartProps {
  data: WaveLineChartDataPoint[];
  title?: string;
  yAxisLabel?: string;
  showYAxisLabels?: boolean;
  showXAxisLabels?: boolean;
  showGrid?: boolean;
  showAreaFill?: boolean;
  height?: number;
  color?: string;
  className?: string;
}

export const WaveLineChart: React.FC<WaveLineChartProps> = ({
  data,
  title,
  yAxisLabel,
  showYAxisLabels = true,
  showXAxisLabels = true,
  showGrid = true,
  showAreaFill = true,
  height = 320,
  color = '#006FCF',
  className
}) => {
  if (data.length === 0) return null;

  // Calculate min and max for Y-axis
  const values = data.map(d => d.value);
  const minValue = Math.min(...values);
  const maxValue = Math.max(...values);

  // Add padding to the range
  const range = maxValue - minValue;
  const yMin = minValue - range * 0.05;
  const yMax = maxValue + range * 0.05;

  // Generate Y-axis steps
  const stepCount = 8;
  const stepSize = (yMax - yMin) / stepCount;
  const ySteps = Array.from({ length: stepCount + 1 }, (_, i) =>
    yMin + (stepSize * i)
  );

  // Chart dimensions
  const chartWidth = 800;
  const chartHeight = height - 80;
  const padding = {
    top: 20,
    right: 40,
    bottom: showXAxisLabels ? 60 : 20,
    left: showYAxisLabels ? 60 : 20
  };

  const innerWidth = chartWidth - padding.left - padding.right;
  const innerHeight = chartHeight - padding.top - padding.bottom;

  // Scale functions
  const xScale = (index: number) =>
    (index / (data.length - 1)) * innerWidth;

  const yScale = (value: number) =>
    innerHeight - ((value - yMin) / (yMax - yMin)) * innerHeight;

  // Generate smooth spline path (Catmull-Rom to Cubic Bezier conversion logic)
  const getSplinePath = () => {
    if (data.length === 0) return '';

    const points = data.map((point, i) => ({
      x: xScale(i),
      y: yScale(point.value)
    }));

    if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;

    let path = `M ${points[0].x} ${points[0].y}`;

    for (let i = 0; i < points.length - 1; i++) {
      const p0 = points[i === 0 ? 0 : i - 1];
      const p1 = points[i];
      const p2 = points[i + 1];
      const p3 = points[i + 2] || points[i + 1]; // Use p2 if p3 doesn't exist

      // Control points calculation (tension = 1/6 is a standard smoothing factor)
      const cp1x = p1.x + (p2.x - p0.x) / 6;
      const cp1y = p1.y + (p2.y - p0.y) / 6;

      const cp2x = p2.x - (p3.x - p1.x) / 6;
      const cp2y = p2.y - (p3.y - p1.y) / 6;

      path += ` C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${p2.x} ${p2.y}`;
    }

    return path;
  };

  const pathData = getSplinePath();
  const areaPathData = `${pathData} L ${innerWidth} ${innerHeight} L 0 ${innerHeight} Z`;

  return (
    <div className={`w-full bg-transparent ${className || ''}`}>
      {title && (
        <h3 className="text-xl md:text-2xl font-bold text-slate-900 mb-6 tracking-tight">
          {title}
        </h3>
      )}

      <div className="relative" style={{ height: `${height}px` }}>
        <svg
          width="100%"
          height={chartHeight}
          viewBox={`0 0 ${chartWidth} ${chartHeight}`}
          className="overflow-visible"
          preserveAspectRatio="none"
        >
          <defs>
            <linearGradient id={`gradient-${color.replace('#', '')}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={color} stopOpacity="0.2" />
              <stop offset="100%" stopColor={color} stopOpacity="0" />
            </linearGradient>
          </defs>

          <g transform={`translate(${padding.left}, ${padding.top})`}>
            {/* Horizontal grid lines */}
            {showGrid && ySteps.map((step, i) => (
              <line
                key={`grid-${i}`}
                x1={0}
                y1={yScale(step)}
                x2={innerWidth}
                y2={yScale(step)}
                stroke="#E5E7EB"
                strokeWidth="1"
              />
            ))}

            {/* Vertical grid lines */}
            {showGrid && data.map((_, i) => (
              <line
                key={`vgrid-${i}`}
                x1={xScale(i)}
                y1={0}
                x2={xScale(i)}
                y2={innerHeight}
                stroke="#F3F4F6"
                strokeWidth="1"
              />
            ))}

            {/* Y-axis labels */}
            {showYAxisLabels && ySteps.map((step, i) => (
              <text
                key={`y-label-${i}`}
                x={-10}
                y={yScale(step)}
                textAnchor="end"
                dominantBaseline="middle"
                className="text-sm fill-muted-foreground"
                style={{ fontFamily: 'Instrument Sans, sans-serif' }}
              >
                {step.toFixed(1)}
              </text>
            ))}

            {/* Area Fill */}
            {showAreaFill && (
              <motion.path
                d={areaPathData}
                fill={`url(#gradient-${color.replace('#', '')})`}
                stroke="none"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 1.5, ease: "easeInOut" }}
              />
            )}

            {/* Line path */}
            <motion.path
              d={pathData}
              fill="none"
              stroke={color}
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 1.5, ease: "easeInOut" }}
            />

            {/* Data points (Circles) */}
            {data.map((point, i) => {
              const x = xScale(i);
              const y = yScale(point.value);
              const size = 8;
              const radius = size / 2;

              return (
                <g key={`point-${i}`} className="group">
                  <motion.circle
                    cx={x}
                    cy={y}
                    r={radius}
                    fill="#FFFFFF"
                    stroke={color}
                    strokeWidth="2.5"
                    className="cursor-pointer hover:scale-150 transition-transform origin-center z-10"
                    style={{ transformOrigin: `${x}px ${y}px` }}
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ duration: 0.3, delay: 1 + (i * 0.1) }}
                  />

                  {/* Tooltip */}
                  <g className="opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none">
                    <rect
                      x={x - 50}
                      y={y - 55}
                      width="100"
                      height="45"
                      rx="6"
                      fill="#006FCF"
                      className="drop-shadow-lg"
                    />
                    <path
                      d={`M${x - 8} ${y - 10} L${x} ${y - 2} L${x + 8} ${y - 10} Z`}
                      fill="#006FCF"
                    />
                    <text
                      x={x}
                      y={y - 28}
                      textAnchor="middle"
                      fill="white"
                      className="text-base font-semibold"
                      style={{ fontFamily: 'Instrument Sans, sans-serif' }}
                    >
                      {point.label}: {point.value}
                    </text>
                  </g>
                </g>
              );
            })}

            {/* X-axis labels */}
            {showXAxisLabels && data.map((point, i) => (
              <text
                key={`x-label-${i}`}
                x={xScale(i)}
                y={innerHeight + 30}
                textAnchor="middle"
                className="text-sm font-medium fill-muted-foreground"
                style={{ fontFamily: 'Instrument Sans, sans-serif' }}
              >
                {point.label}
              </text>
            ))}
          </g>
        </svg>
      </div>
    </div>
  );
};
