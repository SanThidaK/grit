import React, { useState, ReactNode } from 'react';

interface AccordionProps {
  children: ReactNode;
}

/**
 * Accordion Component
 * Manages the state for multiple CollapsibleList components, ensuring only one
 * panel is open at any given time.
 * * Each child *must* be a CollapsibleList component.
 */
const Accordion: React.FC<AccordionProps> = ({ children }) => {
  // State holds the index of the currently open item (or null if none are open)
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const togglePanel = (index: number) => {
    // If the clicked panel is already open, close it (set null).
    // Otherwise, open the clicked panel (set its index).
    setOpenIndex(prevIndex => (prevIndex === index ? null : index));
  };

  // Convert children to an array to iterate over them
  const accordionItems = React.Children.toArray(children);

  return (
    <div className="w-full space-y-3">
      {accordionItems.map((child, index) => {
        // Ensure the child is a valid React element before cloning
        if (!React.isValidElement(child)) return child;

        return (
          <React.Fragment key={index}>
            {React.cloneElement(child, {
              // Inject the controlled props into each CollapsibleList child:
              isOpen: openIndex === index,
              onToggle: () => togglePanel(index),
            } as Partial<any>)} 
            {/* Note: TypeScript casting is simplified here for cloning React elements */}
          </React.Fragment>
        );
      })}
    </div>
  );
};

export default Accordion;