import React from 'react';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';

interface JobBar {
  label: string;
  value: number;
  color: string;
}

interface TopConsumingJobsChartProps {
  data?: JobBar[];
  className?: string;
}

const defaultData: JobBar[] = [
  { label: 'Job 1', value: 37700, color: '#006FCF' },
  { label: 'Job 2', value: 74000, color: '#03227F' },
  { label: 'Job 3', value: 45300, color: '#00E4B0' },
  { label: 'Job 4', value: 37700, color: '#F8CA00' },
  { label: 'Job 5', value: 58000, color: '#22BBFF' },
  { label: 'Job 6', value: 45300, color: '#8994AF' },
];

const yAxisLabels = ['≥80k', '70k', '60k', '50k', '40k', '30k', '20k', '10k', '0k'];
const maxValue = 80000;

export const TopConsumingJobsChart: React.FC<TopConsumingJobsChartProps> = ({
  data = defaultData,
  className,
}) => {
  return (
    <div
      className={cn(
        'bg-white rounded-2xl border border-[#EEEEF0] overflow-hidden',
        className
      )}
    >
      <Header />
      <ChartArea data={data} />
    </div>
  );
};

function Header() {
  return (
    <div className="px-5 py-3.5 border-b border-[#EEEEF0]">
      <h3 className="text-sm font-semibold text-[#0249A7] tracking-tight">
        Top Consuming Jobs
      </h3>
    </div>
  );
}

interface ChartAreaProps {
  data: JobBar[];
}

function ChartArea({ data }: ChartAreaProps) {
  return (
    <div className="px-5 pt-6 pb-5">
      <div className="flex">
        <YAxis />
        <div className="flex-1 relative">
          <GridLines />
          <Bars data={data} />
        </div>
      </div>
    </div>
  );
}

function YAxis() {
  return (
    <div className="flex flex-col justify-between pr-3 shrink-0" style={{ height: 240 }}>
      {yAxisLabels.map((label) => (
        <span
          key={label}
          className="text-xs text-[#262626] leading-none text-right tabular-nums"
        >
          {label}
        </span>
      ))}
    </div>
  );
}

function GridLines() {
  return (
    <div
      className="absolute inset-0 flex flex-col justify-between pointer-events-none"
      style={{ height: 240 }}
    >
      {yAxisLabels.map((label) => (
        <div key={label} className="w-full h-px bg-[#D4D4D4]" />
      ))}
    </div>
  );
}

interface BarsProps {
  data: JobBar[];
}

function Bars({ data }: BarsProps) {
  return (
    <div className="flex items-end justify-around gap-2" style={{ height: 240 }}>
      {data.map((bar, i) => {
        const pct = Math.min((bar.value / maxValue) * 100, 100);
        return (
          <div key={bar.label} className="flex flex-col items-center flex-1">
            <div className="w-full flex items-end" style={{ height: 240 }}>
              <motion.div
                className="w-full"
                style={{ backgroundColor: bar.color }}
                initial={{ height: 0 }}
                animate={{ height: `${pct}%` }}
                transition={{ duration: 0.6, ease: 'easeOut', delay: i * 0.08 }}
                title={`${bar.label}: ${bar.value.toLocaleString()}`}
              />
            </div>
            <span className="mt-2 text-[11px] text-[#53565A] font-normal text-center whitespace-nowrap">
              {bar.label}
            </span>
          </div>
        );
      })}
    </div>
  );
}
