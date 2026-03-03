import React from 'react';
import { cn } from '@/lib/utils';

interface CheckboxProps {
  checked?: boolean;
  onChange?: (checked: boolean) => void;
  className?: string;
  disabled?: boolean;
}

export const Checkbox: React.FC<CheckboxProps> = ({ 
  checked = false,
  onChange,
  className,
  disabled = false
}) => {
  const handleChange = () => {
    if (!disabled && onChange) {
      onChange(!checked);
    }
  };

  return (
    <div
      role="checkbox"
      aria-checked={checked}
      aria-disabled={disabled}
      onClick={handleChange}
      className={cn(
        'w-6 h-6 rounded-md border-2 flex items-center justify-center transition-all cursor-pointer',
        checked 
          ? 'bg-blue-500 border-blue-500' 
          : 'bg-white border-slate-300 hover:border-slate-400',
        disabled && 'opacity-50 cursor-not-allowed',
        className
      )}
    >
      {checked && (
        <svg 
          width="16" 
          height="16" 
          viewBox="0 0 16 16" 
          fill="none" 
          xmlns="http://www.w3.org/2000/svg"
        >
          <path 
            d="M13 4L6 11L3 8" 
            stroke="white" 
            strokeWidth="2" 
            strokeLinecap="round" 
            strokeLinejoin="round"
          />
        </svg>
      )}
    </div>
  );
};
