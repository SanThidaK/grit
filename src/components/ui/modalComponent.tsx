import React, { useState, useEffect, Dispatch, SetStateAction } from 'react';
import { X } from 'lucide-react';

type Props = {
  children: React.ReactNode;
  isOpen: boolean;
  position?: 'top' | 'center' | 'bottom';
  onClose: Dispatch<SetStateAction<boolean>>;
};

const ModalComponent = ({
  children, isOpen = true, position = 'bottom', onClose,
}: Props) => {

  // const [isOpen, onClose] = useState(isComparing);
  // State for managing the transition classes
  const [isTransitioning, setIsTransitioning] = useState(false);

  // Control open/close animation
  useEffect(() => {
    if (isOpen) {
      // Start the transition in the next tick after component mounts/updates
      setTimeout(() => setIsTransitioning(true), 10);
    } else {
      setIsTransitioning(false);
    }
  }, [isOpen]);

  // Close on Escape Key Press
  useEffect(() => {
    if (!isOpen) return;

    const handleEscape = (event: any) => {
      if (event.key === 'Escape') {
        onClose(false);
      }
    };

    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('keydown', handleEscape);
    };
  }, [isOpen, onClose]);


  // Return null if closed and transition is complete
  if (!isOpen && !isTransitioning) return null;

  // Transition classes for sliding effect
  const modalTransform = isTransitioning
    ? 'translate-y-0 opacity-100'
    : 'translate-y-full opacity-0';
  
  const positionClasses = {
    top: 'items-start',
    center: 'items-center',
    bottom: 'items-end',
  }[position];

  return (
    isOpen &&
    <div className="flex flex-col items-center">

      {/* Info Modal */}
      <div
        className={`fixed inset-0 z-50 flex justify-center items-end transition-opacity duration-300 pointer-events-none ${isOpen ? 'bg-gray-900/10' : 'bg-opacity-0'} ${positionClasses}`}
      >
        {/* Clickable area for backdrop close action, only when open */}
        {/* <div
          className={`absolute inset-0 z-0 ${isOpen ? 'pointer-events-auto' : 'pointer-events-none'}`}
          onClick={() => onClose(false)}
        ></div> */}

        {/* Modal Container - positioned at the bottom */}
        <div
          className={`relative z-10 w-full max-w-sm sm:max-w-lg mx-auto transform transition-all duration-500 ease-out 
            bg-white dark:bg-gray-800 shadow-2xl mb-0  
            ${modalTransform}
            ${position === 'top' ? 'rounded-b-2xl' : 'rounded-t-2xl'} 
            ${isOpen ? 'pointer-events-auto' : 'pointer-events-none'}`
          }
          onClick={(e) => e.stopPropagation()} // Prevents closing when clicking inside
          role="dialog"
          aria-modal="false" // Setting to false because the background is still interactive (scrolling)
          aria-labelledby="modal-title"
        >
          {/* Header */}
          <div className={`flex justify-end items-center pt-2 px-4 text-white ${position === 'top' ? 'rounded-b-2xl' : 'rounded-t-2xl'}`}>
            <button
              onClick={() => onClose(false)}
              className="p-1 rounded-full hover:bg-white/20 transition duration-150 cursor-pointer"
              aria-label="Close pop-up"
            >
              <X size={24} />
            </button>
          </div>

          {/* Body Content */}
          <div className="px-6 pb-6 text-gray-700 dark:text-gray-300">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ModalComponent;