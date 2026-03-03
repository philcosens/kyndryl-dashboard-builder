import React from 'react';
import { cn } from '@/lib/utils';

interface IconButtonProps {
  icon?: React.ReactNode;
  children?: React.ReactNode;
  onClick?: () => void;
  variant?: 'outline' | 'solid' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const IconButton: React.FC<IconButtonProps> = ({ 
  icon,
  children,
  onClick,
  variant = 'outline',
  size = 'md',
  className 
}) => {
  const variantStyles = {
    outline: 'border-2 border-slate-300 text-slate-500 hover:border-slate-400 hover:text-slate-600',
    solid: 'bg-slate-900 text-white hover:bg-slate-800',
    ghost: 'text-slate-600 hover:bg-slate-100',
  };

  const sizeStyles = {
    sm: 'px-4 py-2 text-sm',
    md: 'px-6 py-3 text-base',
    lg: 'px-8 py-4 text-xl',
  };

  return (
    <button 
      onClick={onClick}
      className={cn(
        'flex items-center gap-3 rounded-full font-medium transition-colors',
        variantStyles[variant],
        sizeStyles[size],
        className
      )}
    >
      {icon}
      {children}
    </button>
  );
};
