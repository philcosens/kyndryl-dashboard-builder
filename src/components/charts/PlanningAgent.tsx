import React from 'react';
import { cn } from '@/lib/utils';
import { Divider } from '@/components/ui/atoms/Divider';
import { IconButton } from '@/components/ui/atoms/IconButton';

interface PlanningAgentProps {
  className?: string;
}

const PlusIcon: React.FC = () => (
  <svg 
    width="24" 
    height="24" 
    viewBox="0 0 24 24" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="2" 
    strokeLinecap="round" 
    strokeLinejoin="round"
  >
    <line x1="12" y1="5" x2="12" y2="19" />
    <line x1="5" y1="12" x2="19" y2="12" />
  </svg>
);

export const PlanningAgent: React.FC<PlanningAgentProps> = ({ className }) => {
  const handleFollowUp = () => {
    // Placeholder for follow-up action
    console.log('Ask a follow-up clicked');
  };

  return (
    <div className={cn('bg-white p-8 md:p-12 rounded-lg shadow-sm border border-slate-200', className)}>
      <h2 className="text-4xl md:text-5xl font-bold text-slate-900 mb-6 tracking-tight">
        Planning Agent
      </h2>
      
      <Divider className="mb-8" />
      
      <p className="text-slate-600 text-xl md:text-2xl leading-relaxed mb-12 max-w-3xl">
        Ask me anything. I can help clarify questions, create alternate schedules, create an PDF export, etc.
      </p>
      
      <IconButton 
        icon={<PlusIcon />}
        onClick={handleFollowUp}
        variant="outline"
        size="lg"
      >
        Ask a follow-up
      </IconButton>
    </div>
  );
};
