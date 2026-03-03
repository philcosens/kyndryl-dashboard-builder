import React from 'react';
import { cn } from '@/lib/utils';

export interface ProcessorTypeData {
  id: string;
  type: string;
  mipsUsed: number;
  percentage: number;
  color: string;
}

interface ProcessorTypeTableProps {
  data?: ProcessorTypeData[];
  totalMips?: number;
  className?: string;
}

const defaultData: ProcessorTypeData[] = [
  {
    id: '1',
    type: 'General Purpose (GP)',
    mipsUsed: 77916.06,
    percentage: 91.6,
    color: '#118DFF'
  },
  {
    id: '2',
    type: 'zIIP Offload',
    mipsUsed: 7124.08,
    percentage: 8.4,
    color: '#12239E'
  }
];

export const ProcessorTypeTable: React.FC<ProcessorTypeTableProps> = ({
  data = defaultData,
  totalMips = 85040.14,
  className
}) => {
  return (
    <div className={cn('w-full bg-white rounded-lg border border-slate-200 overflow-hidden', className)}>
      {/* Header Row */}
      <div className="grid grid-cols-3 gap-4 px-6 py-4 border-b border-slate-200">
        <div className="text-base md:text-xl font-bold text-blue-600">
          Processor Type
        </div>
        <div className="text-base md:text-xl font-bold text-blue-600 text-right">
          Total MIPS Used
        </div>
        <div className="text-base md:text-xl font-bold text-blue-600 text-right">
          % of Application Total
        </div>
      </div>

      {/* Data Rows */}
      <div className="divide-y divide-slate-200">
        {data.map((item) => (
          <div key={item.id} className="grid grid-cols-3 gap-4 px-6 py-5 items-center">
            {/* Processor Type */}
            <div className="flex items-center gap-3">
              <div
                className="w-6 h-6 md:w-8 md:h-8 rounded-full flex-shrink-0"
                style={{ backgroundColor: item.color }}
              />
              <span className="text-lg md:text-2xl font-semibold text-slate-900">
                {item.type}
              </span>
            </div>

            {/* MIPS Used */}
            <div className="text-lg md:text-2xl font-normal text-slate-900 text-right">
              {item.mipsUsed.toLocaleString('en-US', {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2
              })}
            </div>

            {/* Percentage */}
            <div className="text-lg md:text-2xl font-normal text-slate-900 text-right">
              ~{item.percentage}%
            </div>
          </div>
        ))}
      </div>

      {/* Total Row */}
      <div className="grid grid-cols-3 gap-4 px-6 py-5 border-t-2 border-slate-300 bg-slate-50">
        <div className="text-xl md:text-2xl font-bold text-slate-900">
          Total MIPS
        </div>
        <div className="text-xl md:text-2xl font-bold text-slate-900 text-right">
          {totalMips.toLocaleString('en-US', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
          })}
        </div>
        <div className="text-xl md:text-2xl font-bold text-slate-900 text-right">
          100%
        </div>
      </div>
    </div>
  );
};
