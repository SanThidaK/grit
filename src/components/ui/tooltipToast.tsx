"use client";

import React, { useState } from 'react';

type TooltipToastProps = {
  children: React.ReactNode;
  text: string;
  className?: string;
  position?: 'top' | 'bottom' | 'left' | 'right';
  toggle?: boolean;
  toggleOnClick?: (s: boolean) => void;
};

const TooltipToast = ({ 
  children, 
  text, 
  className = '', 
  position = 'bottom', 
  toggle = false, 
  toggleOnClick 
}: TooltipToastProps) => {
  const [isHovering, setIsHovering] = useState(false);

  // 1. Fixed positioning logic: Removed global centering to let specific classes work
  const positionMap = {
    top: 'bottom-full left-1/2 -translate-x-1/2 mb-2',
    bottom: 'top-full left-1/2 -translate-x-1/2 mt-2',
    left: 'right-full top-1/2 -translate-y-1/2 mr-2',
    right: 'left-full top-1/2 -translate-y-1/2 ml-2',
  };

  const activeClasses = isHovering || toggle ? 'opacity-100 visible' : 'opacity-0 invisible';

  return (
    <div 
      className={`group relative inline-block ${className}`}
      onMouseEnter={() => setIsHovering(true)}
      onMouseLeave={() => setIsHovering(false)}
      // Added a small check to prevent toggle if toggleOnClick isn't provided
      onClick={() => toggleOnClick?.(!toggle)} 
    >
      {/* Trigger */}
      {children}

      {/* Popover Content */}
      <div
        className={`
          absolute z-50
          min-w-max w-auto max-w-xs
          p-2 text-sm font-medium
          bg-gray-800 dark:bg-gray-100
          text-white dark:text-gray-900
          rounded-lg shadow-xl
          pointer-events-none 
          transition-all duration-200 ease-in-out
          ${positionMap[position]}
          ${activeClasses}
        `}
        style={{ whiteSpace: 'normal' }}
      >
        {text}
      </div>
    </div>
  );
};

export default TooltipToast;