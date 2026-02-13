import { ChevronUp } from 'lucide-react';
import React, { useState, useRef, useEffect, useCallback, ReactNode, useId } from 'react';

// Define the props for the CollapsibleList component
interface CollapsibleListProps {
  title: string;
  children: ReactNode;
  uniqueId: string,
  isOpen: boolean,
  onToggle: (s: boolean) => void,
}

/**
 * A reusable, accessible Collapsible List component styled with Tailwind CSS.
 * Clicking the title button toggles the visibility of the children content.
 */
const CollapsibleList: React.FC<CollapsibleListProps> = ({
  title,
  children,
  uniqueId,
  isOpen,
  onToggle
}) => {
  // const [isOpen, setIsOpen] = useState(initialOpen);
  const dropdownRef = useRef<HTMLDivElement>(null);
  
  // CRITICAL FIX: Generate a unique ID for this instance
  // const uniqueId = useId(); 

  // Close when clicking outside (still useful for dismissing the panel)
  const handleClickOutside = useCallback((event: MouseEvent) => {
    if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
      onToggle(false);
    }
  }, []);

  useEffect(() => {
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [handleClickOutside]);

  // The core toggle function
  const toggleContent = () => onToggle(prev => !prev);

  // Keyboard navigation for accessibility
  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Escape') {
      onToggle(false);
    }
  };

  return (
    // Use an accessible block element for the toggle structure
    <div className="relative w-full text-left">
      {/* Clickable Toggle Button/Header */}
      <div>
        <button
          type="button"
          className={`inline-flex justify-between items-center w-full font-semibold transition duration-250 ${isOpen && "border-b border-gray-600 pb-2"}`}
          aria-expanded={isOpen}
          // FIXED: Use the unique ID for aria-controls
          aria-controls={uniqueId} 
          onClick={toggleContent}
        >
          {title}
          {/* Chevron Icon for visual toggle state */}
          {
            isOpen ? <ChevronUp size={20} /> : <ChevronUp className="transform rotate-180" size={20} />
          }
        </button>
      </div>

      {/* Collapsible Content Panel */}
      <div
        id={uniqueId} 
        className={`overflow-hidden transition-all duration-300 ease-in-out ${isOpen ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0 mt-0'}`}
        role="region"
      >
        <div className="p-4 flex flex-col gap-3">
          {children}
        </div>
      </div>
    </div>
  );
};

export default CollapsibleList;