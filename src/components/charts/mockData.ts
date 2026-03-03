import { GanttChartData } from './types';

export const mockGanttData: GanttChartData = {
  timelineLabels: ['Jan', 'Mar', 'Jun', 'Sep', 'Dec'],
  tasks: [
    {
      id: 'task-1',
      label: 'Tank External Inspection',
      segments: [
        { id: 'seg-1-1', category: 'static', startPercent: 0, widthPercent: 15 },
        { id: 'seg-1-2', category: 'static', startPercent: 25, widthPercent: 20 },
        { id: 'seg-1-3', category: 'static', startPercent: 60, widthPercent: 10 },
      ]
    },
    {
      id: 'task-2',
      label: 'Pump Vibration Check',
      segments: [
        { id: 'seg-2-1', category: 'rotating', startPercent: 10, widthPercent: 10 },
        { id: 'seg-2-2', category: 'rotating', startPercent: 30, widthPercent: 15 },
        { id: 'seg-2-3', category: 'rotating', startPercent: 55, widthPercent: 25 },
        { id: 'seg-2-4', category: 'rotating', startPercent: 85, widthPercent: 10 },
      ]
    },
    {
      id: 'task-3',
      label: 'Compressor Alignment',
      segments: [
        { id: 'seg-3-1', category: 'rotating', startPercent: 5, widthPercent: 20 },
        { id: 'seg-3-2', category: 'instrumentation', startPercent: 40, widthPercent: 15 },
        { id: 'seg-3-3', category: 'rotating', startPercent: 70, widthPercent: 15 },
      ]
    },
    {
      id: 'task-4',
      label: 'Heat Exchanger Cleaning',
      segments: [
        { id: 'seg-4-1', category: 'static', startPercent: 15, widthPercent: 30 },
        { id: 'seg-4-2', category: 'static', startPercent: 55, widthPercent: 35 },
      ]
    },
    {
      id: 'task-5',
      label: 'Instrument Calibration',
      segments: [
        { id: 'seg-5-1', category: 'instrumentation', startPercent: 0, widthPercent: 25 },
        { id: 'seg-5-2', category: 'instrumentation', startPercent: 35, widthPercent: 20 },
        { id: 'seg-5-3', category: 'instrumentation', startPercent: 65, widthPercent: 20 },
        { id: 'seg-5-4', category: 'instrumentation', startPercent: 90, widthPercent: 10 },
      ]
    }
  ]
};

export const mockPreventiveData: GanttChartData = {
  timelineLabels: [
    'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 
    'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
  ],
  tasks: [
    {
      id: '1',
      label: 'Tank External Inspection',
      segments: [
        { id: '1-1', category: 'static', startPercent: 0, widthPercent: 15 },
        { id: '1-2', category: 'rotating', startPercent: 20, widthPercent: 10 },
        { id: '1-3', category: 'instrumentation', startPercent: 35, widthPercent: 20 }
      ]
    },
    {
      id: '2',
      label: 'Pump Vibration Check',
      segments: [
        { id: '2-1', category: 'rotating', startPercent: 10, widthPercent: 25 },
        { id: '2-2', category: 'static', startPercent: 40, widthPercent: 15 }
      ]
    },
    {
      id: '3',
      label: 'Compressor Alignment',
      segments: [
        { id: '3-1', category: 'rotating', startPercent: 5, widthPercent: 30 },
        { id: '3-2', category: 'instrumentation', startPercent: 45, widthPercent: 10 }
      ]
    },
    {
      id: '4',
      label: 'Heat Exchanger Cleaning',
      segments: [
        { id: '4-1', category: 'static', startPercent: 15, widthPercent: 35 },
        { id: '4-2', category: 'instrumentation', startPercent: 60, widthPercent: 15 }
      ]
    },
    {
      id: '5',
      label: 'Instrument Calibration',
      segments: [
        { id: '5-1', category: 'instrumentation', startPercent: 0, widthPercent: 20 },
        { id: '5-2', category: 'rotating', startPercent: 25, widthPercent: 15 },
        { id: '5-3', category: 'static', startPercent: 50, widthPercent: 25 }
      ]
    }
  ]
};

export const mockPredictiveData: GanttChartData = {
  timelineLabels: [
    'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
    'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
  ],
  tasks: [
    {
      id: '1',
      label: 'Vibration Trending',
      segments: [
        { id: '1-1', category: 'instrumentation', startPercent: 35, widthPercent: 8 },
        { id: '1-2', category: 'static', startPercent: 45, widthPercent: 15 },
        { id: '1-3', category: 'rotating', startPercent: 62, widthPercent: 10 },
        { id: '1-4', category: 'static', startPercent: 50, widthPercent: 12 },
        { id: '1-5', category: 'instrumentation', startPercent: 54, widthPercent: 28 },
        { id: '1-6', category: 'rotating', startPercent: 85, widthPercent: 8 }
      ]
    },
    {
      id: '2',
      label: 'Oil Analysis',
      segments: [
        { id: '2-1', category: 'static', startPercent: 12, widthPercent: 8 },
        { id: '2-2', category: 'instrumentation', startPercent: 22, widthPercent: 5 },
        { id: '2-3', category: 'rotating', startPercent: 28, widthPercent: 18 },
        { id: '2-4', category: 'rotating', startPercent: 60, widthPercent: 7 },
        { id: '2-5', category: 'instrumentation', startPercent: 68, widthPercent: 7 },
        { id: '2-6', category: 'static', startPercent: 76, widthPercent: 20 }
      ]
    },
    {
      id: '3',
      label: 'Thermography',
      segments: [
        { id: '3-1', category: 'instrumentation', startPercent: 18, widthPercent: 8 },
        { id: '3-2', category: 'static', startPercent: 27, widthPercent: 3 },
        { id: '3-3', category: 'static', startPercent: 44, widthPercent: 30 },
        { id: '3-4', category: 'instrumentation', startPercent: 76, widthPercent: 40 },
        { id: '3-5', category: 'rotating', startPercent: 118, widthPercent: 12 }
      ]
    },
    {
      id: '4',
      label: 'Ultrasonic Leak Detection',
      segments: [
        { id: '4-1', category: 'rotating', startPercent: 20, widthPercent: 12 },
        { id: '4-2', category: 'instrumentation', startPercent: 34, widthPercent: 5 },
        { id: '4-3', category: 'rotating', startPercent: 75, widthPercent: 18 },
        { id: '4-4', category: 'static', startPercent: 95, widthPercent: 10 },
        { id: '4-5', category: 'instrumentation', startPercent: 107, widthPercent: 35 }
      ]
    }
  ]
};
