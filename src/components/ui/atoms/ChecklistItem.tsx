import React from 'react';
import { cn } from '@/lib/utils';
import { Checkbox } from './Checkbox';

interface ChecklistItemProps {
  title: string;
  description: string;
  checked?: boolean;
  onChange?: (checked: boolean) => void;
  className?: string;
}

export const ChecklistItem: React.FC<ChecklistItemProps> = ({ 
  title,
  description,
  checked = false,
  onChange,
  className
}) => {
  return (
    <div 
      className={cn(
        'flex items-start gap-4 p-6 rounded-2xl border-2 transition-all',
        checked 
          ? 'bg-blue-50 border-blue-50' 
          : 'bg-white border-slate-200 hover:border-slate-300',
        className
      )}
      onClick={() => onChange?.(!checked)}
    >
      <div className="flex-shrink-0 mt-1">
        <Checkbox checked={checked} onChange={onChange} />
      </div>
      
      <div className="flex-1">
        <h3 className={cn(
          'text-lg md:text-xl font-semibold mb-2',
          checked ? 'text-slate-700' : 'text-slate-600'
        )}>
          {title}
        </h3>
        <p className="text-slate-600 text-base leading-relaxed">
          {description}
        </p>
      </div>
    </div>
  );
};
