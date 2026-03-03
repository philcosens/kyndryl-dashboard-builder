import React, { useState } from 'react';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

interface TokenDropZoneProps {
  children: React.ReactNode;
  componentName: string;
  className?: string;
}

export const TokenDropZone: React.FC<TokenDropZoneProps> = ({
  children,
  componentName,
  className
}) => {
  const [isDraggingOver, setIsDraggingOver] = useState(false);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'copy';
  };

  const handleDragEnter = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDraggingOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDraggingOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDraggingOver(false);

    try {
      const tokenData = e.dataTransfer.getData('token');
      if (!tokenData) return;

      const token = JSON.parse(tokenData);
      applyToken(token);
    } catch (error) {
      console.error('Failed to parse dropped token', error);
      toast.error('Failed to map token');
    }
  };

  const [appliedStyles, setAppliedStyles] = useState<React.CSSProperties>({});

  const applyToken = (token: any) => {
     let varName = '';
     let value = token.values.light; // Default to light mode value for now

     // Determine which CSS variable to override based on componentName and token type
     // This is a simplified mapping logic
     if (componentName === 'Bar Chart') {
       if (token.type === 'color') varName = '--bar-fill';
     } else if (componentName === 'Impact Stats Card') {
       if (token.type === 'color') varName = '--card-bg'; // Default to bg
       if (token.type === 'text') varName = '--card-title-size'; // Hypothetical
       // If token is dark, we might want to change text color too, but let's keep it simple
     } else if (componentName.includes('Maintenance Section')) {
       if (token.type === 'color') varName = '--header-bg';
     }

     if (varName) {
       // Check if value is a reference to another variable
       const cssValue = value.startsWith('var(') ? value : value;

       setAppliedStyles(prev => ({
         ...prev,
         [varName]: cssValue
       }));

       toast.success(`Mapped token "${token.name}" to ${componentName}`, {
         description: `Applied to ${varName}`,
         duration: 3000,
       });
     } else {
       toast.error(`No suitable property found for token type "${token.type}" on ${componentName}`);
     }
  };

  // Listen for custom token-drop events (from the node connection interaction)
  React.useEffect(() => {
    const handleCustomDrop = (e: CustomEvent) => {
       const { token } = e.detail;
       applyToken(token);
       setIsDraggingOver(false);
    };

    // We attach the listener to the element via ref in a real app,
    // but here we can rely on event bubbling if we attach to the div.
    // However, React synthetic events obscure native events sometimes.
    // Let's use a ref.
  }, []);

  const divRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const el = divRef.current;
    if (!el) return;

    const handleCustomDrop = (e: Event) => {
      const customEvent = e as CustomEvent;
      applyToken(customEvent.detail.token);
      setIsDraggingOver(false); // Reset visual state
    };

    // We also need to listen for global mouse moves if we want to highlight
    // when a connection line is over this zone, but we don't have global drag state here.
    // For now, we rely on the visual feedback of the line itself.
    // Or we could listen for a custom 'token-drag-over' event.

    el.addEventListener('token-drop', handleCustomDrop);
    return () => {
      el.removeEventListener('token-drop', handleCustomDrop);
    };
  }, [componentName]); // Re-bind if componentName changes

  return (
    <div
      ref={divRef}
      style={appliedStyles}
      data-token-drop-zone
      data-component-name={componentName}
      onDragOver={handleDragOver}
      onDragEnter={handleDragEnter}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={cn(
        'relative transition-all duration-200 rounded-lg',
        isDraggingOver && 'ring-2 ring-blue-500 ring-offset-2 bg-blue-50/10',
        className
      )}
    >
      {isDraggingOver && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-blue-500/10 backdrop-blur-[1px] rounded-lg pointer-events-none">
          <div className="bg-white/90 text-blue-600 px-4 py-2 rounded-full shadow-lg font-medium text-sm flex items-center gap-2">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M19 11v-2a2 2 0 0 0-2-2H9" />
              <path d="M5 21v-2a2 2 0 0 1 2-2h4" />
              <path d="M22 21v-2a2 2 0 0 0-2-2H19" />
              <path d="M19 4L22 7L19 10" />
            </svg>
            Drop to map token
          </div>
        </div>
      )}
      {children}
    </div>
  );
};
