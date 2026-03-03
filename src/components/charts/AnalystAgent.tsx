import React from 'react';
import { Divider } from '@/components/ui/atoms/Divider';
import { IconButton } from '@/components/ui/atoms/IconButton';

interface Suggestion {
  id: string;
  text: string;
}

interface AnalystAgentProps {
  suggestions?: Suggestion[];
}

const defaultSuggestions: Suggestion[] = [
  {
    id: '1',
    text: 'I can update your dashboard to show additional metrics'
  },
  {
    id: '2',
    text: 'I can create custom alerts'
  }
];

export const AnalystAgent: React.FC<AnalystAgentProps> = ({ 
  suggestions = defaultSuggestions 
}) => {
  return (
    <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-8 md:p-10">
      {/* Title */}
      <h2 className="text-4xl md:text-5xl font-bold text-slate-900 mb-6">
        Analyst Agent
      </h2>

      {/* Divider */}
      <Divider className="mb-6" />

      {/* Subtitle */}
      <p className="text-lg md:text-xl text-slate-600 mb-6">
        Ask me anything. Some ideas:
      </p>

      {/* Suggestions List */}
      <ul className="space-y-4 mb-8 ml-6 list-disc list-outside">
        {suggestions.map((suggestion) => (
          <li 
            key={suggestion.id}
            className="text-lg md:text-xl text-slate-700 leading-relaxed"
          >
            {suggestion.text}
          </li>
        ))}
      </ul>

      {/* Ask Follow-up Button */}
      <div className="flex items-center">
        <IconButton
          variant="outline"
          size="md"
          icon={
            <svg
              width="16"
              height="16"
              viewBox="0 0 16 16"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M8 3.5V12.5M3.5 8H12.5"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          }
        >
          Ask a follow-up
        </IconButton>
      </div>
    </div>
  );
};
