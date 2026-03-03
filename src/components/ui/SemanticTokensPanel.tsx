import React, { useState, useEffect } from 'react';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence, useDragControls } from 'framer-motion';
import { 
  SemanticToken, 
  Collection, 
  initialCollections, 
  designCollections, 
  responsiveCollections, 
  modularCollections 
} from '@shared/tokens';

interface SemanticTokensPanelProps {
  isOpen: boolean;
  onClose: () => void;
  mode: 'semantic' | 'design' | 'responsive' | 'modular';
}

// Helper to wrap HSL values for CSS display if needed
const hsl = (value: string | undefined) => {
  if (!value) return '';
  if (value.startsWith('#') || value.startsWith('var') || value.includes('rem') || value.includes('px')) return value;
  // If value is HSL space separated (e.g., "0 0% 100%"), wrap it
  if (/^[\d.]+\s+[\d.]+%?\s+[\d.]+%?/.test(value)) return `hsl(${value})`;
  return value;
};

// Helper to convert hex to space-separated HSL (simple approximation)
const hexToHsl = (hex: string): string => {
  let r = 0, g = 0, b = 0;
  if (hex.length === 4) {
    r = parseInt("0x" + hex[1] + hex[1]);
    g = parseInt("0x" + hex[2] + hex[2]);
    b = parseInt("0x" + hex[3] + hex[3]);
  } else if (hex.length === 7) {
    r = parseInt("0x" + hex[1] + hex[2]);
    g = parseInt("0x" + hex[3] + hex[4]);
    b = parseInt("0x" + hex[5] + hex[6]);
  }
  r /= 255; g /= 255; b /= 255;
  let cmin = Math.min(r,g,b), cmax = Math.max(r,g,b), delta = cmax - cmin;
  let h = 0, s = 0, l = 0;

  if (delta === 0) h = 0;
  else if (cmax === r) h = ((g - b) / delta) % 6;
  else if (cmax === g) h = (b - r) / delta + 2;
  else h = (r - g) / delta + 4;

  h = Math.round(h * 60);
  if (h < 0) h += 360;

  l = (cmax + cmin) / 2;
  s = delta === 0 ? 0 : delta / (1 - Math.abs(2 * l - 1));
  
  s = +(s * 100).toFixed(1);
  l = +(l * 100).toFixed(1);

  return `${h} ${s}% ${l}%`;
};

export const SemanticTokensPanel: React.FC<SemanticTokensPanelProps> = ({
  isOpen,
  onClose,
  mode
}) => {
  const [collections, setCollections] = useState<Collection[]>(initialCollections);
  const [selectedCollectionId, setSelectedCollectionId] = useState<string>('');

  // Update collections when mode changes
  useEffect(() => {
    let newCollections = initialCollections;
    if (mode === 'design') newCollections = designCollections;
    if (mode === 'responsive') newCollections = responsiveCollections;
    if (mode === 'modular') newCollections = modularCollections;

    setCollections(newCollections);
    setSelectedCollectionId(newCollections[0]?.id || '');
  }, [mode]);

  const activeCollection = collections.find(c => c.id === selectedCollectionId) || collections[0];

  if (!activeCollection) return null;

  // Effect to apply changes to DOM
  useEffect(() => {
    // We create a style tag to override CSS variables
    const styleId = 'semantic-token-overrides';
    let styleEl = document.getElementById(styleId);

    if (!styleEl) {
      styleEl = document.createElement('style');
      styleEl.id = styleId;
      document.head.appendChild(styleEl);
    }

    let css = ':root {\n';
    let darkCss = '.dark {\n';

    collections.forEach(collection => {
      collection.tokens.forEach(token => {
        // Light mode
        if (token.values.light) {
          // Check if value is already a CSS variable reference or valid CSS value
          const value = token.values.light.startsWith('var(--') ? token.values.light : token.values.light;
          css += `  --${token.name}: ${value};\n`;
        }
        // Dark mode
        if (token.values.dark) {
          const value = token.values.dark.startsWith('var(--') ? token.values.dark : token.values.dark;
          darkCss += `  --${token.name}: ${value};\n`;
        }
      });
    });

    css += '}\n\n';
    darkCss += '}\n';

    styleEl.textContent = css + darkCss;

    return () => {
      // Cleanup not really needed as we want persistence during session
    };
  }, [collections]);

  const handleTokenChange = (collectionId: string, tokenName: string, mode: 'light' | 'dark', newValue: string) => {
    setCollections(prev => prev.map(col => {
      if (col.id !== collectionId) return col;
      
      return {
        ...col,
        tokens: col.tokens.map(token => {
          if (token.name !== tokenName) return token;
          
          let formattedValue = newValue;
          // If it's a semantic color (HSL space separated) and user inputs hex, convert it
          if (col.id === 'semantic-colors' && newValue.startsWith('#')) {
             formattedValue = hexToHsl(newValue);
          }
          
          return {
            ...token,
            values: {
              ...token.values,
              [mode]: formattedValue
            }
          };
        })
      };
    }));
  };

  const handleAddToken = () => {
    const newName = prompt('Enter token name (without -- prefix):');
    if (!newName) return;

    // Check for duplicates
    const collection = collections.find(c => c.id === selectedCollectionId);
    if (collection?.tokens.some(t => t.name === newName)) {
      alert(`Token "${newName}" already exists in this collection.`);
      return;
    }

    setCollections(prev => prev.map(col => {
      if (col.id !== selectedCollectionId) return col;

      // Determine default value based on collection type
      let defaultLight = '';
      let defaultDark = '';
      let type: SemanticToken['type'] = 'text';

      if (col.id.includes('color')) {
        defaultLight = '#ffffff';
        defaultDark = '#000000';
        type = 'color';
      } else if (col.id.includes('spacing') || col.id.includes('radii') || col.id.includes('size')) {
        defaultLight = '1rem';
        defaultDark = '1rem';
        type = 'size';
      } else if (col.id.includes('shadow')) {
        defaultLight = 'none';
        defaultDark = 'none';
        type = 'shadow';
      }

      const newToken: SemanticToken = {
        name: newName,
        description: 'Custom token',
        values: { light: defaultLight, dark: defaultDark },
        type
      };

      return {
        ...col,
        tokens: [...col.tokens, newToken]
      };
    }));
  };

  const handleReset = () => {
    if (window.confirm('Are you sure you want to reset all tokens to their default values?')) {
      setCollections(initialCollections);
    }
  };

  const [dragStart, setDragStart] = useState<{ x: number; y: number } | null>(null);
  const [dragCurrent, setDragCurrent] = useState<{ x: number; y: number } | null>(null);
  const [draggedToken, setDraggedToken] = useState<SemanticToken | null>(null);
  const dragControls = useDragControls();

  useEffect(() => {
    if (dragStart) {
      const handleMouseMove = (e: MouseEvent) => {
        setDragCurrent({ x: e.clientX, y: e.clientY });
      };

      const handleMouseUp = (e: MouseEvent) => {
        const dropTarget = document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-token-drop-zone]');

        if (dropTarget && draggedToken) {
           const componentName = dropTarget.getAttribute('data-component-name');
           // Dispatch a custom event or reuse the logic from TokenDropZone
           // Since we are outside the React tree of the drop zone, we can manually trigger the callback
           // But since TokenDropZone logic is simple, we can just find the component instance...
           // actually we can't easily access the React instance state.
           // Instead, we will dispatch a custom DOM event that TokenDropZone listens to.

           const event = new CustomEvent('token-drop', {
             detail: { token: draggedToken, x: e.clientX, y: e.clientY },
             bubbles: true
           });
           dropTarget.dispatchEvent(event);
        }

        setDragStart(null);
        setDragCurrent(null);
        setDraggedToken(null);
      };

      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);

      return () => {
        window.removeEventListener('mousemove', handleMouseMove);
        window.removeEventListener('mouseup', handleMouseUp);
      };
    }
  }, [dragStart, draggedToken]);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Connection Line Overlay */}
          {dragStart && dragCurrent && (
            <svg className="fixed inset-0 pointer-events-none z-[9999]" style={{ width: '100vw', height: '100vh' }}>
              <path
                d={`M${dragStart.x},${dragStart.y} C${dragStart.x + 50},${dragStart.y} ${dragCurrent.x - 50},${dragCurrent.y} ${dragCurrent.x},${dragCurrent.y}`}
                fill="none"
                stroke="#3b82f6"
                strokeWidth="2"
                strokeDasharray="4"
              />
              <circle cx={dragStart.x} cy={dragStart.y} r="4" fill="#3b82f6" />
              <circle cx={dragCurrent.x} cy={dragCurrent.y} r="4" fill="#3b82f6" />
            </svg>
          )}

          {/* Panel */}
          <motion.div
            key="panel"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            drag
            dragListener={false}
            dragControls={dragControls}
            dragMomentum={false}
            className="fixed top-20 right-20 z-50 w-[800px] h-[600px] bg-[#1e1e1e] text-white shadow-2xl flex border border-[#333] rounded-lg overflow-hidden"
          >
            {/* Sidebar */}
            <div className="w-64 border-r border-[#333] flex flex-col bg-[#1e1e1e]">
              <div className="p-4 border-b border-[#333]">
                <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider">Variables</h2>
              </div>

              <div className="flex-1 overflow-y-auto py-2">
                <div className="px-4 py-2 text-xs font-semibold text-gray-500 mb-2">Collections</div>
                {collections.map(collection => (
                  <button
                    key={collection.id}
                    onClick={() => setSelectedCollectionId(collection.id)}
                    className={cn(
                      "w-full text-left px-4 py-2 text-sm flex justify-between items-center transition-colors",
                      selectedCollectionId === collection.id
                        ? "bg-[#333] text-white"
                        : "text-gray-400 hover:text-white hover:bg-[#2a2a2a]"
                    )}
                  >
                    <span>{collection.name}</span>
                    <span className="text-xs text-gray-500">{collection.tokens.length}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Main Content */}
            <div className="flex-1 flex flex-col bg-[#1e1e1e] h-full overflow-hidden">
              {/* Header (Drag Handle) */}
              <div
                className="h-16 border-b border-[#333] flex items-center justify-between px-6 bg-[#1e1e1e] cursor-move"
                onPointerDown={(e) => dragControls.start(e)}
              >
                <div className="flex items-center gap-4 w-full">
                  <div className="flex-1">
                    <div className="flex items-center text-sm text-gray-400 mb-1">
                      <span className="w-1/3">Name</span>
                      <span className="w-1/3 pl-4">Amex Light</span>
                      <span className="w-1/3 pl-4">Amex Dark</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2 ml-4">
                  <button
                    onClick={handleReset}
                    className="px-3 py-1.5 text-xs font-medium text-gray-300 bg-[#333] hover:bg-[#444] rounded-md transition-colors whitespace-nowrap"
                  >
                    Reset
                  </button>
                  <button
                    onClick={onClose}
                    className="p-2 text-gray-400 hover:text-white hover:bg-[#333] rounded-full transition-colors"
                  >
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M18 6L6 18M6 6L18 18" />
                    </svg>
                  </button>
                </div>
              </div>

              {/* Table Content */}
              <div className="flex-1 overflow-y-auto">
                <div className="w-full">
                  {/* Category Header */}
                  <div className="px-6 py-3 bg-[#252525] border-b border-[#333] flex justify-between items-center sticky top-0 z-10">
                    <span className="text-sm text-gray-400 font-medium">{activeCollection.name}</span>
                    <button
                      onClick={handleAddToken}
                      className="text-xs flex items-center gap-1 text-blue-400 hover:text-blue-300 transition-colors"
                    >
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <line x1="12" y1="5" x2="12" y2="19"></line>
                        <line x1="5" y1="12" x2="19" y2="12"></line>
                      </svg>
                      Add token
                    </button>
                  </div>

                  <div className="divide-y divide-[#333]">
                    {activeCollection.tokens.map((token) => {
                       const lightColor = hsl(token.values.light);
                       const darkColor = hsl(token.values.dark);
                       
                       return (
                        <div
                          key={token.name}
                          className={cn(
                            "flex items-center px-6 py-4 hover:bg-[#252525] group transition-colors",
                            draggedToken?.name === token.name && "bg-[#252525] ring-1 ring-inset ring-blue-500"
                          )}
                        >
                          {/* Connection Node */}
                          <div
                             className={cn(
                               "mr-3 w-3 h-3 rounded-full border border-gray-500 bg-transparent hover:bg-blue-500 hover:border-blue-500 cursor-crosshair transition-colors",
                               draggedToken?.name === token.name && "bg-blue-500 border-blue-500 scale-125"
                             )}
                             onMouseDown={(e) => {
                               e.stopPropagation();
                               e.preventDefault();
                               const rect = e.currentTarget.getBoundingClientRect();
                               setDragStart({ x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 });
                               setDragCurrent({ x: e.clientX, y: e.clientY });
                               setDraggedToken(token);
                             }}
                          />

                          {/* Name Column */}
                          <div className="w-1/3 pr-4">
                             <div className="flex items-center gap-3">
                               <div className="w-6 h-6 rounded-full border border-gray-600 flex items-center justify-center text-gray-400">
                                 {token.type === 'color' && (
                                   <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="4"/></svg>
                                 )}
                                 {token.type === 'text' && (
                                   <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 7V4h16v3"/><path d="M9 20h6"/><path d="M12 4v16"/></svg>
                                 )}
                                 {token.type === 'size' && (
                                   <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12H3"/><path d="M21 6H3"/><path d="M21 18H3"/></svg>
                                 )}
                                 {token.type === 'shadow' && (
                                   <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10z"/><path d="M12 18a6 6 0 1 0 0-12 6 6 0 0 0 0 12z"/></svg>
                                 )}
                               </div>
                               <div>
                                 <div className="text-sm font-medium text-gray-200">{token.name}</div>
                               </div>
                             </div>
                          </div>

                          {/* Light Mode Column */}
                          <div className="w-1/3 px-4">
                            <div className="flex items-center gap-2 px-3 py-2 bg-[#1e1e1e] border border-[#333] rounded-md focus-within:border-blue-500 focus-within:ring-1 focus-within:ring-blue-500">
                              {token.type === 'color' && (
                                <>
                                  <div 
                                    className="w-4 h-4 rounded border border-gray-600 flex-shrink-0"
                                    style={{ backgroundColor: lightColor }} 
                                  />
                                  <input 
                                    type="color" 
                                    className="absolute opacity-0 w-8 h-8 cursor-pointer"
                                    onChange={(e) => handleTokenChange(activeCollection.id, token.name, 'light', e.target.value)}
                                  />
                                </>
                              )}
                              <input 
                                type="text"
                                className="bg-transparent border-none outline-none text-sm text-gray-300 font-mono w-full"
                                value={token.values.light}
                                onChange={(e) => handleTokenChange(activeCollection.id, token.name, 'light', e.target.value)}
                              />
                            </div>
                          </div>

                          {/* Dark Mode Column */}
                          <div className="w-1/3 pl-4">
                            <div className="flex items-center gap-2 px-3 py-2 bg-[#1e1e1e] border border-[#333] rounded-md focus-within:border-blue-500 focus-within:ring-1 focus-within:ring-blue-500">
                              {token.type === 'color' && (
                                <>
                                  <div 
                                    className="w-4 h-4 rounded border border-gray-600 flex-shrink-0"
                                    style={{ backgroundColor: darkColor }}
                                  />
                                  <input 
                                    type="color" 
                                    className="absolute opacity-0 w-8 h-8 cursor-pointer"
                                    onChange={(e) => handleTokenChange(activeCollection.id, token.name, 'dark', e.target.value)}
                                  />
                                </>
                              )}
                              <input 
                                type="text"
                                className="bg-transparent border-none outline-none text-sm text-gray-300 font-mono w-full"
                                value={token.values.dark}
                                onChange={(e) => handleTokenChange(activeCollection.id, token.name, 'dark', e.target.value)}
                              />
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};
