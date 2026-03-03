import React, { useState } from 'react';
import { cn } from '@/lib/utils';
import { Divider } from '@/components/ui/atoms/Divider';
import { ChecklistItem } from '@/components/ui/atoms/ChecklistItem';

interface NextStepsItem {
  id: string;
  title: string;
  description: string;
  checked: boolean;
}

interface NextStepsProps {
  className?: string;
}

const CheckIcon: React.FC = () => (
  <svg 
    width="24" 
    height="24" 
    viewBox="0 0 24 24" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="2.5" 
    strokeLinecap="round" 
    strokeLinejoin="round"
  >
    <polyline points="20 6 9 17 4 12" />
  </svg>
);

export const NextSteps: React.FC<NextStepsProps> = ({ className }) => {
  const [items, setItems] = useState<NextStepsItem[]>([
    {
      id: '1',
      title: 'Lock the predictive cadence',
      description: 'Monthly vibration trending, quarterly oil analysis & ultrasound, semi-annual IR—already in your plan.',
      checked: true
    },
    {
      id: '2',
      title: 'Close the loop on alerts',
      description: 'Act before ISO 10816/20816 "restricted/damage" thresholds are reached; failures accelerate when running off BEP.',
      checked: false
    },
    {
      id: '3',
      title: 'Confirm redundancy & spares',
      description: 'Stock seals/bearings/couplers; pre-stage kits for the top 1-2 critical pumps.',
      checked: false
    }
  ]);

  const handleItemChange = (id: string, checked: boolean) => {
    setItems(items.map(item => 
      item.id === id ? { ...item, checked } : item
    ));
  };

  const handleSubmit = () => {
    console.log('Submit clicked', items);
    // Handle submit logic here
  };

  return (
    <div className={cn('bg-white p-8 md:p-12 rounded-lg shadow-sm border border-slate-200', className)}>
      <h2 className="text-4xl md:text-5xl font-bold text-slate-900 mb-6 tracking-tight">
        Next Steps
      </h2>
      
      <Divider className="mb-8" />
      
      <div className="space-y-4 mb-8">
        {items.map((item) => (
          <ChecklistItem
            key={item.id}
            title={item.title}
            description={item.description}
            checked={item.checked}
            onChange={(checked) => handleItemChange(item.id, checked)}
          />
        ))}
      </div>

      <Divider className="mb-8" />
      
      <button 
        onClick={handleSubmit}
        className="w-full flex items-center justify-center gap-3 px-8 py-5 bg-slate-900 text-white text-xl font-semibold rounded-full hover:bg-slate-800 transition-colors"
      >
        <CheckIcon />
        Submit
      </button>
    </div>
  );
};
