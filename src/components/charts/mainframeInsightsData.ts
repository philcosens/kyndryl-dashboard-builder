import { LineChartDataPoint } from './LineChart';
import { ScatterPlotDataPoint } from './ScatterPlot';

// Overall MIPS Consumption Trend
export const mipsConsumptionTrendData: LineChartDataPoint[] = [
  { label: 'Dec 1', value: 3.05 },
  { label: 'Dec 4', value: 2.75 },
  { label: 'Dec 7', value: 2.7 },
  { label: 'Dec 10', value: 2.65 },
  { label: 'Dec 13', value: 2.62 }
];

// Response Time Anomaly Deviations
export const anomalyDeviationsData: ScatterPlotDataPoint[] = [
  { x: 42, y: 450000, label: 'Anomaly 1: 42 std dev, 0.45M value' },
  { x: 45, y: 480000, label: 'Anomaly 2: 45 std dev, 0.48M value' },
  { x: 50, y: 520000, label: 'Anomaly 3: 50 std dev, 0.52M value' },
  { x: 85, y: 720000, label: 'Anomaly 4: 85 std dev, 0.72M value' },
  { x: 95, y: 850000, label: 'Anomaly 5: 95 std dev, 0.85M value' }
];
