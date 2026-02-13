"use client";

import { BookOpen, LogOut, Moon, SpellCheck2, Sun } from "lucide-react";
import TooltipToast from "../ui/tooltipToast";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

type Props = {
  isDarkMode: boolean;
  setIsDarkMode: (s: boolean) => void;
  setIsOpen: (s: boolean) => void;
};

const Header = ({ isDarkMode, setIsDarkMode, setIsOpen }: Props) => {

  const router = useRouter();

  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    // const fetchUser = async () => {
    //   const puter = (window as any).puter;
    //   if (!puter?.auth) return setTimeout(fetchUser, 500);
    //   try {
    //     const currentUser = await puter.auth.getUser(); 
    //     setUser(currentUser);
    //   } catch {
    //     setUser(null);
    //   }
    // };
    // fetchUser();
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    } else {
      setUser(null);
    }
  }, []);

  // console.log(user, 'user ------------------')
  // Puter AppID -> "app-21a90ace-c828-5601-83ef-8fb70fc9985e"

  const handleLogout = async () => {
    const puter = (window as any).puter;
    await puter.auth.signOut();
    // setUser(null);
    // onLogin?.(null);
    localStorage.removeItem("user");
  };

  return (
    <header className="border-b pb-4 mb-4 border-gray-700/50">
      <div className="flex justify-end gap-6 items-center">
        <p className="font-bold bg-gradient-to-r from-blue-500 via-rose-500 to-indigo-500 bg-clip-text text-transparent">
          {user && user?.username}
        </p>
        {/* <button
          onClick={() => setIsDarkMode((prev: boolean) => !prev)}
          className={`cursor-pointer p-2 rounded-xl transition-colors ${isDarkMode ? 'bg-gray-700 text-white hover:bg-gray-600' : 'bg-gray-200 text-gray-800 hover:bg-gray-300'} shadow-md`}
          aria-label="Toggle dark mode"
          title="Toggle Dark Mode"
        >
          {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
        </button> */}

        <button
          onClick={handleLogout}
          className={`cursor-pointer p-2 rounded-xl transition-colors ${isDarkMode ? 'bg-gray-700 text-white hover:bg-gray-600' : 'bg-gray-200 text-gray-800 hover:bg-gray-300'} shadow-md`}
          aria-label="LogOut"
          title="LogOut"
        >
          <LogOut size={20} />
        </button>
      </div>
    </header>
  )
}

export default Header;