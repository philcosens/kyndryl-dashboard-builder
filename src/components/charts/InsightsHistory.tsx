import React, { useState } from 'react';

export interface InsightItem {
  id: string;
  title: string;
}

interface InsightsHistoryProps {
  items?: InsightItem[];
  onItemClick?: (id: string) => void;
  selectedId?: string;
}

const defaultItems: InsightItem[] = [
  { id: '1', title: 'Mainframe Telemetry Key Metrics' },
  { id: '2', title: 'GlobeStar Complexity Score' },
  { id: '3', title: 'Projected Triumph Mod Timeline' },
  { id: '4', title: 'MIPS Consumption' },
  { id: '5', title: 'Batch Job Failure Rate' },
  { id: '6', title: 'Dependencies Between Batch Job...' },
  { id: '7', title: 'Top Batch Jobs' },
  { id: '8', title: 'Data Integration Demand Projecti...' }
];

export const InsightsHistory: React.FC<InsightsHistoryProps> = ({
  items = defaultItems,
  onItemClick,
  selectedId: controlledSelectedId
}) => {
  const [internalSelectedId, setInternalSelectedId] = useState<string>(items[0]?.id || '1');
  const selectedId = controlledSelectedId ?? internalSelectedId;

  const handleItemClick = (id: string) => {
    if (!controlledSelectedId) {
      setInternalSelectedId(id);
    }
    onItemClick?.(id);
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-slate-200 overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
        <h2 className="text-2xl font-bold text-slate-900">
          Insights History
        </h2>
        
        {/* Sliders Icon */}
        <button 
          className="text-slate-600 hover:text-slate-900 transition-colors"
          aria-label="Settings"
        >
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M3 8H7M7 8C7 9.10457 7.89543 10 9 10C10.1046 10 11 9.10457 11 8C11 6.89543 10.1046 6 9 6C7.89543 6 7 6.89543 7 8ZM17 8H21M3 16H13M17 16H21M17 16C17 17.1046 17.8954 18 19 18C20.1046 18 21 17.1046 21 16C21 14.8954 20.1046 14 19 14C17.8954 14 17 14.8954 17 16Z"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
      </div>

      {/* List Items */}
      <div className="divide-y divide-slate-100">
        {items.map((item) => {
          const isSelected = item.id === selectedId;
          
          return (
            <button
              key={item.id}
              onClick={() => handleItemClick(item.id)}
              className={`
                w-full text-left px-6 py-4 transition-colors
                ${isSelected 
                  ? 'bg-blue-50 text-slate-900' 
                  : 'bg-white text-slate-700 hover:bg-slate-50'
                }
              `}
            >
              <div className="text-base font-medium">
                {item.title}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
