"use client";

import { BookOpen, Flashlight, Globe, Home, Snail, SpellCheck2, Zap } from "lucide-react";
import TooltipToast from "../ui/tooltipToast";
import { useRouter } from "next/navigation";

import NavLink from "./navLink";
import { GermanFlagIcon } from "../icons";

type Props = {
  isDarkMode: boolean;
};

const footerLinks = [
  { id: 1, 
    label: "Home", 
    icon: <Home size={30} className="text-slate-500 hover:text-white" />, 
    activeIcon: <Home size={30}  />, 
    route: '/' 
  },
  { id: 2, 
    label: "Check Grammar", 
    icon: <SpellCheck2 size={30} className="text-slate-500 hover:text-white" />, 
    activeIcon: <SpellCheck2 size={30}  />, 
    route: '/check_grammar' 
  },
  { id: 3, 
    label: "Grammar Analysis", 
    icon: <Snail size={30} className="text-slate-500 hover:text-white" />, 
    activeIcon: <Snail size={30}  />, 
    route: '/grammar-analysis' 
  },
  { id: 4, 
    label: "Flashcards", 
    icon: <Zap size={30} className="text-slate-500 hover:text-white" />, 
    activeIcon: <Zap size={30}  />, 
    route: '/flashcards' 
  },
  { id: 5, 
    label: "German", 
    icon: <GermanFlagIcon active={false} />, 
    activeIcon: <GermanFlagIcon active={true} />, 
    route: '/german' 
  },
];

const Footer = ({ isDarkMode }: Props) => {

  const router = useRouter();

  const background = isDarkMode ? 'bg-[#0D1117]' : 'bg-gray-100';

  return (
    <footer className={`fixed bottom-0 left-0 right-0 z-10 flex items-center gap-6 border-t pt-4 w-full md:max-w-[80%] lg:max-w-[60%] mx-auto p-4 border-gray-700/50 ${background}`}>
      { footerLinks.map((link) => 
        <div key={link.id} onClick={() => router.push(link.route)}>
          <TooltipToast text={link.label} position="top"
            className={`cursor-pointer p-2 transition-colors`}
          >
            <NavLink 
              href={link.route} 
              baseIcon={link.icon} 
              activeIcon={link.activeIcon}
            >
              {link.label}
            </NavLink>
            {/* {link.icon} */}
          </TooltipToast>
        </div>
      )}
    </footer>
  )
}

export default Footer;