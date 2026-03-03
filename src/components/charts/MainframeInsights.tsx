import React, { useState } from 'react';

interface MainframeInsightsProps {
  children?: React.ReactNode;
  onClose?: () => void;
}

export const MainframeInsights: React.FC<MainframeInsightsProps> = ({
  children,
  onClose
}) => {
  return (
    <div className="bg-card rounded-lg shadow-lg border border-border">
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-border">
        <h2 className="text-lg font-semibold text-card-foreground">
          Mainframe Insights
        </h2>

        <div className="flex items-center gap-4">
          {/* Custom Alerts Link */}
          <button className="flex items-center gap-2 text-sm font-medium text-chart-rotating hover:opacity-80 transition-opacity">
            <div className="w-2 h-2 rounded-full bg-chart-rotating"></div>
            Custom Alerts
          </button>

          {/* Close Button */}
          {onClose && (
            <button
              onClick={onClose}
              className="text-muted-foreground hover:text-card-foreground transition-colors"
              aria-label="Close"
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 20 20"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M15 5L5 15M5 5L15 15"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="p-6">
        {children}
      </div>
    </div>
  );
};
