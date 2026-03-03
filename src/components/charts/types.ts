export type EquipmentCategory = 'rotating' | 'static' | 'instrumentation';

export interface BarSegment {
  id: string;
  category: EquipmentCategory;
  startPercent: number;  // Position from left (0-100%)
  widthPercent: number;  // Width (0-100%)
}

export interface GanttTask {
  id: string;
  label: string;
  segments: BarSegment[];
}

export interface GanttChartData {
  tasks: GanttTask[];
  timelineLabels: string[]; // e.g., ['Jan', 'Feb', ...]
}

export interface DonutChartSegment {
  id: string;
  value: number; // Percentage (0-100)
  color: string; // Hex color or CSS variable
  label?: string;
}

export interface DonutChartData {
  percentage: number; // Main percentage to display (0-100)
  label?: string; // e.g., 'Complete'
  segments?: DonutChartSegment[]; // Optional multi-segment donut
}
