import React from 'react';
import { LineChart } from './LineChart';
import { mipsConsumptionTrendData } from './mainframeInsightsData';

interface MipsConsumptionTrendCardProps {
  className?: string;
}

export const MipsConsumptionTrendCard: React.FC<MipsConsumptionTrendCardProps> = ({ className }) => {
  return (
    <LineChart
      data={mipsConsumptionTrendData}
      title="Overall MIPS Consumption Trend"
      yAxisLabel="Average Value"
      xAxisSubLabel="2025"
      height={320}
    />
  );
};
