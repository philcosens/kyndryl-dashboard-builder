import React, { useState } from 'react';
import { cn } from '@/lib/utils';
import { PromptLibraryDropdown, ChatHistorySection } from './PromptLibraryDropdown';

interface PromptInputProps {
  placeholder?: string;
  onSubmit?: (value: string) => void;
  onPromptLibraryClick?: () => void;
  chatHistory?: ChatHistorySection[];
  onHistoryItemSelect?: (itemId: string) => void;
  className?: string;
}

export const PromptInput: React.FC<PromptInputProps> = ({
  placeholder = 'Ask anything',
  onSubmit,
  onPromptLibraryClick,
  chatHistory,
  onHistoryItemSelect,
  className
}) => {
  const [value, setValue] = useState('');
  const [isLibraryOpen, setIsLibraryOpen] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (value.trim() && onSubmit) {
      onSubmit(value);
      setValue('');
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  return (
    <form onSubmit={handleSubmit} className={cn('w-full relative', className)}>
      <div className="relative flex items-center bg-card border-2 border-input rounded-3xl p-3 md:p-4 hover:border-ring focus-within:border-primary transition-colors">
        {/* Plus Icon */}
        <div className="flex items-center pl-2 md:pl-3 pr-3 md:pr-4">
          <svg
            width="28"
            height="28"
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="text-muted-foreground"
          >
            <path
              d="M12 5V19M5 12H19"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>

        {/* Input Field */}
        <input
          type="text"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          className={cn(
            'flex-1 text-lg md:text-xl text-foreground placeholder:text-muted-foreground',
            'bg-transparent border-none outline-none',
            'font-normal'
          )}
        />

        {/* Submit Button (Up Arrow) */}
        <button
          type="submit"
          className={cn(
            'ml-3 flex items-center justify-center',
            'w-12 h-12 md:w-14 md:h-14',
            'bg-muted hover:bg-muted/80',
            'rounded-full transition-colors',
            'flex-shrink-0'
          )}
          aria-label="Submit"
        >
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="text-primary"
          >
            <path
              d="M12 19V5M5 12L12 5L19 12"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
      </div>

      {/* Prompt Library Button */}
      <button
        type="button"
        onClick={() => {
          setIsLibraryOpen(true);
          onPromptLibraryClick?.();
        }}
        className={cn(
          'mt-3 md:mt-4 flex items-center gap-2 px-4 py-2',
          'text-sm md:text-base text-muted-foreground hover:text-foreground',
          'bg-muted/50 hover:bg-muted',
          'border border-border/50',
          'rounded-full transition-colors',
          'font-normal'
        )}
      >
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="text-muted-foreground"
        >
          <circle
            cx="11"
            cy="11"
            r="8"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M21 21L16.65 16.65"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        Prompt library
      </button>

      {/* Prompt Library Dropdown */}
      <PromptLibraryDropdown
        isOpen={isLibraryOpen}
        onClose={() => setIsLibraryOpen(false)}
        sections={chatHistory}
        onItemSelect={onHistoryItemSelect}
      />
    </form>
  );
};
