"use client";

import React, { useEffect, useRef } from 'react';
import { Zap, Heart, Star } from 'lucide-react';

/**
 * Interface for a gradient color stop.
 */
interface GradientStop {
  offset: string; // e.g., "0%", "50%"
  color: string;  // e.g., "#FF0000", "blue-500" (use hex or standard color names)
}

interface GradientIconProps {
  /** The Lucide icon component itself (e.g., Zap, Heart) */
  icon: React.FC<React.SVGProps<SVGSVGElement>>;
  /** Unique ID for the SVG gradient definition */
  gradientId?: string;
  /** Array of color stops defining the gradient */
  stops?: GradientStop[];
  /** Size of the icon */
  size?: number;
  /** Tailwind classes for container/overall styling */
  className?: string;
  gradientClasses?: string;
}

// 1. Lightning/Zap Icon Gradient (Blue to Purple)
const bluePurpleStops: GradientStop[] = [
  { offset: "0%", color: "#6366F1" }, // Indigo-500
  { offset: "100%", color: "#EC4899" } // Pink-500
];

// 2. Heart Icon Gradient (Red to Orange)
const redOrangeStops: GradientStop[] = [
  { offset: "0%", color: "#EF4444" }, // Red-500
  { offset: "70%", color: "#F97316" } // Orange-500
];

// 3. Star Icon Gradient (Yellow/Gold)
const goldStops: GradientStop[] = [
  { offset: "0%", color: "#FCD34D" }, // Amber-300
  { offset: "50%", color: "#D97706" }, // Amber-700
  { offset: "100%", color: "#FCD34D" }
];

/**
 * A custom component to render Lucide icons with an SVG gradient stroke.
 * This component wraps the Lucide icon, injects the necessary <defs> for the gradient,
 * and forces the icon's stroke to use the gradient's URL ID.
 */
export const GradientInlineIcon: React.FC<GradientIconProps> = ({ 
  icon: Icon, 
  gradientId = "blue-purple-gradient", 
  stops = bluePurpleStops, 
  size = 25, 
  className = '' // Now applied to the Icon component
}) => {
  
  return (
    // The wrapper div is still useful for layout and ensuring touch target size
    <div className="inline-block" style={{ width: size, height: size }}>
      <Icon 
        size={size}
        // Pass the external className directly to the Icon component (the SVG element)
        className={`transition-all duration-300 ${className}`} 
        // IMPORTANT: We set stroke to reference the gradient URL
        stroke={`url(#${gradientId})`}
        strokeWidth={2} // Ensure stroke is visible
        fill="none" // Ensure the interior is not filled by the gradient
      >
        {/* SVG <defs> tag is used to define reusable elements like gradients */}
        <defs>
          <linearGradient 
            id={gradientId} 
            x1="0%" 
            y1="0%" 
            x2="100%" 
            y2="100%" // Diagonal gradient
          >
            {stops.map((stop, index) => (
              <stop 
                key={index}
                offset={stop.offset}
                stopColor={stop.color}
              />
            ))}
          </linearGradient>
        </defs>
      </Icon>
    </div>
  );
};

const GradientIcon: React.FC<GradientIconProps> = ({ 
  icon: Icon, 
  gradientId, 
  gradientClasses,
  size = 25, 
  className = '' 
}) => {
  const iconRef = useRef<SVGSVGElement>(null);
  const defsRef = useRef<HTMLDivElement>(null);

  // --- HACK: Extract SVG <defs> from CSS and inject into the icon ---
  useEffect(() => {
    if (iconRef.current && defsRef.current) {
        // Find the custom gradient CSS definition container
        const defsContainer = defsRef.current;
        
        // This container holds the inner SVG definition we need as its innerHTML
        const gradientDefs = defsContainer.innerHTML;

        if (gradientDefs) {
            // Create a temporary SVG element to hold the definition
            const tempSvg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
            tempSvg.innerHTML = gradientDefs;

            // Find the <defs> element in the Lucide icon
            let targetDefs = iconRef.current.querySelector('defs');
            
            // If <defs> doesn't exist (some Lucide icons don't create it until later), create it
            if (!targetDefs) {
                targetDefs = document.createElementNS("http://www.w3.org/2000/svg", "defs");
                iconRef.current.prepend(targetDefs); // Add it as the first child
            }

            // Move all children (linearGradient) from the temporary SVG into the icon's <defs>
            while (tempSvg.firstChild) {
                targetDefs.appendChild(tempSvg.firstChild);
            }
        }
    }
  }, [gradientId, gradientClasses]); // Re-run if the class or ID changes

  
  return (
    <div className="inline-block" style={{ width: size, height: size }}>
      
      {/* 1. Invisible div to hold the gradient definition injected via CSS class */}
      <div 
        ref={defsRef}
        className={`hidden ${gradientClasses}`}
      >
        {/* Placeholder: Content will be dynamically inserted here via the style block below */}
      </div>

      {/* 2. The actual icon, referencing the ID defined in the style block */}
      <Icon 
        ref={iconRef}
        size={size}
        className={`transition-all duration-300 ${className}`} 
        // IMPORTANT: We set stroke to reference the gradient URL
        stroke={`url(#${gradientId})`}
        strokeWidth={2} 
        fill="none"
      />
    </div>
  );
};

// --- Main Application Component for Demonstration ---

const App = () => {
  // 1. Lightning/Zap Icon Gradient (Blue to Purple)
  const bluePurpleStops: GradientStop[] = [
    { offset: "0%", color: "#6366F1" }, // Indigo-500
    { offset: "100%", color: "#EC4899" } // Pink-500
  ];
  
  // 2. Heart Icon Gradient (Red to Orange)
  const redOrangeStops: GradientStop[] = [
    { offset: "0%", color: "#EF4444" }, // Red-500
    { offset: "70%", color: "#F97316" } // Orange-500
  ];
  
  // 3. Star Icon Gradient (Yellow/Gold)
  const goldStops: GradientStop[] = [
    { offset: "0%", color: "#FCD34D" }, // Amber-300
    { offset: "50%", color: "#D97706" }, // Amber-700
    { offset: "100%", color: "#FCD34D" }
  ];


  return (
    <div className="min-h-screen bg-gray-900 flex flex-col items-center justify-center p-8 font-sans">
      
      <div className="w-full max-w-xl bg-gray-800 p-8 rounded-2xl shadow-2xl border border-indigo-700">
        <h1 className="text-3xl font-extrabold text-white text-center mb-6">
          Lucide Icon Gradient Examples
        </h1>
        
        <p className="text-gray-400 text-center mb-12">
          This uses the custom **GradientIcon** wrapper component to inject SVG definitions and reference them via the icon's `stroke` property.
        </p>

        {/* --- Gradient Example 1: Zap (Diagonal Blue/Purple) --- */}
        <div className="flex flex-col items-center mb-12 p-6 bg-gray-700 rounded-xl">
          <GradientIcon 
            icon={Zap}
            gradientId="blue-purple-gradient"
            stops={bluePurpleStops}
            size={80}
            className="drop-shadow-lg"
          />
          <p className="mt-4 text-xl font-semibold text-indigo-400">⚡️ Electric Charge</p>
          <code className="mt-2 text-sm text-gray-400">#6366F1 (Indigo) to #EC4899 (Pink)</code>
        </div>
        
        {/* --- Gradient Example 2: Heart (Horizontal Red/Orange) --- */}
        <div className="flex flex-col items-center mb-12 p-6 bg-gray-700 rounded-xl">
          <GradientIcon 
            icon={Heart}
            gradientId="red-orange-gradient"
            stops={redOrangeStops}
            size={100}
            className="animate-pulse"
          />
          <p className="mt-4 text-xl font-semibold text-red-400">❤️ Favorite/Like</p>
          <code className="mt-2 text-sm text-gray-400">#EF4444 (Red) to #F97316 (Orange)</code>
        </div>
        
        {/* --- Gradient Example 3: Star (Metallic Gold) --- */}
        <div className="flex flex-col items-center p-6 bg-gray-700 rounded-xl">
          <GradientIcon 
            icon={Star}
            gradientId="gold-gradient"
            stops={goldStops}
            size={70}
            className="transform rotate-3"
          />
          <p className="mt-4 text-xl font-semibold text-yellow-300">⭐️ Rating/Premium</p>
          <code className="mt-2 text-sm text-gray-400">#FCD34D (Ambient Gold)</code>
        </div>
        
      </div>
    </div>
  );
};

export default GradientIcon;