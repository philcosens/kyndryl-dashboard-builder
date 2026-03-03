import React from 'react';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';

export interface DonutSegment {
  value: number;
  color: string;
  label: string;
}

interface MultiSegmentDonutChartProps {
  segments: DonutSegment[];
  centerValue: string;
  centerLabel?: string;
  size?: number;
  strokeWidth?: number;
  className?: string;
}

export const MultiSegmentDonutChart: React.FC<MultiSegmentDonutChartProps> = ({
  segments,
  centerValue,
  centerLabel,
  size = 320,
  strokeWidth = 50,
  className,
}) => {
  // Calculate total and percentages
  const total = segments.reduce((sum, seg) => sum + seg.value, 0);
  
  // Calculate SVG circle properties
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const center = size / 2;

  // Calculate segment paths
  let currentOffset = 0;
  const segmentPaths = segments.map((segment) => {
    const percentage = (segment.value / total) * 100;
    const segmentLength = (percentage / 100) * circumference;
    const strokeDasharray = `${segmentLength} ${circumference - segmentLength}`;
    const strokeDashoffset = -currentOffset;
    
    currentOffset += segmentLength;
    
    return {
      ...segment,
      strokeDasharray,
      strokeDashoffset,
      percentage,
    };
  });

  return (
    <div className={cn('relative inline-flex items-center justify-center', className)}>
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="transform -rotate-90"
      >
        {/* Render each segment */}
        {segmentPaths.map((segment, index) => (
          <motion.circle
            key={index}
            cx={center}
            cy={center}
            r={radius}
            fill="none"
            stroke={segment.color}
            strokeWidth={strokeWidth}
            strokeLinecap="butt"
            initial={{ strokeDasharray: `0 ${circumference}` }}
            animate={{ strokeDasharray: segment.strokeDasharray }}
            transition={{ duration: 1, ease: "easeOut", delay: index * 0.2 }}
            style={{ strokeDashoffset: segment.strokeDashoffset }}
            className="transition-all duration-700 ease-out"
          />
        ))}
      </svg>

      {/* Center text */}
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <motion.div
          className="text-4xl md:text-5xl font-bold text-slate-900 leading-none"
          initial={{ opacity: 0, scale: 0.5 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.5 }}
        >
          {centerValue}
        </motion.div>
        {centerLabel && (
          <motion.div
            className="text-base md:text-lg text-slate-500 mt-2 font-normal"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.7 }}
          >
            {centerLabel}
          </motion.div>
        )}
      </div>
    </div>
  );
};
