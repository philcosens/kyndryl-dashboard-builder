import React from 'react';
import { MainframeInsights } from './MainframeInsights';
import { KeyTakeaways } from './KeyTakeaways';
import { ScatterPlot } from './ScatterPlot';
import { MipsConsumptionTrendCard } from './MipsConsumptionTrendCard';
import { anomalyDeviationsData } from './mainframeInsightsData';

interface MainframeInsightsPanelProps {
  onClose?: () => void;
}

export const MainframeInsightsPanel: React.FC<MainframeInsightsPanelProps> = ({ 
  onClose 
}) => {
  return (
    <MainframeInsights onClose={onClose}>
      <div className="space-y-8">
        {/* Key Takeaways Section */}
        <KeyTakeaways />

        {/* Charts Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Overall MIPS Consumption Trend */}
          <MipsConsumptionTrendCard />

          {/* Response Time Anomaly Deviations */}
          <ScatterPlot
            data={anomalyDeviationsData}
            title="Response Time Anomaly Deviations"
            xAxisLabel="Deviation Std"
            yAxisLabel="Value"
            height={320}
          />
        </div>
      </div>
    </MainframeInsights>
  );
};
