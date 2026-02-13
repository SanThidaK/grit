"use client";

import { BookOpen, Globe, SpellCheck2 } from "lucide-react";
import TooltipToast from "../ui/tooltipToast";
import { useRouter } from "next/navigation";
import clsx from "clsx";

type Props = {
  isDarkMode: boolean;
  isOpen: boolean;
  setIsOpen: (s: boolean) => void;
};

const Sidebar = ({ isDarkMode, isOpen, setIsOpen }: Props) => {
  
  const router = useRouter();

  const background = isDarkMode ? 'bg-[#0D1117]' : 'bg-gray-100';

  return (
    <aside id="sidebar" className={`flex flex-col items-center justify-center gap-6 fixed top-0 left-0 z-10 pt-4 h-full p-4 ${background}`}>
      <div onClick={() => setIsOpen((prev: boolean) => !prev)}>
        <TooltipToast text="Choose Dictionary" position="right" 
          className={`cursor-pointer p-2 rounded-xl transition-colors ${isDarkMode ? 'bg-gray-700 text-white hover:bg-gray-600' : 'bg-gray-200 text-gray-800 hover:bg-gray-300'} shadow-md`}
        >
          <BookOpen size={20} />
        </TooltipToast>
      </div>
      <div onClick={() => router.push('/check-grammar')}>
        <TooltipToast text="Check Grammar" position="right" 
          className={`cursor-pointer p-2 rounded-xl transition-colors ${isDarkMode ? 'bg-gray-700 text-white hover:bg-gray-600' : 'bg-gray-200 text-gray-800 hover:bg-gray-300'} shadow-md`}
        >
          <SpellCheck2 size={20} />
        </TooltipToast>
      </div>
      <div>
        <TooltipToast text="Free Educational Websites" position="right" 
          className={`cursor-pointer p-2 rounded-xl transition-colors ${isDarkMode ? 'bg-gray-700 text-white hover:bg-gray-600' : 'bg-gray-200 text-gray-800 hover:bg-gray-300'} shadow-md`}
        >
          <Globe size={20} />
        </TooltipToast>
      </div>
    </aside>
  );
};

export default Sidebar;