"use client";

import { useEffect, useState } from "react";
import Header from "./header";
import ModalComponent from "../ui/modalComponent";
import DictionaryContent from "@/pages/home/dictionaryContent";
import Login from "@/pages/login";
import Footer from "./footer";
import GoToTop from "../ui/goToTop";
// import Sidebar from "./sidebar";

type Props = {
  children: React.ReactNode;
}

const Wrapper = ({ children }: Props) => {

  const [user, setUser] = useState<any>(null);
  const [isDarkMode, setIsDarkMode] = useState<boolean>(true);
  const [isOpen, setIsOpen] = useState<boolean>(false);

  const background = isDarkMode ? 'bg-[#0D1117]' : 'bg-gray-100';

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    } else {
      setUser(null);
    }
  }, []);
  
  return (
    // <>
    //   {user === null && <Login onLogin={setUser} />}
    //   {user && 
      
      <main className={`min-h-screen w-full md:max-w-[80%] lg:max-w-[60%] mx-auto pb-[200px] p-4 ${background} font-sans`}>
        {/* <Header isDarkMode={isDarkMode} setIsDarkMode={setIsDarkMode} setIsOpen={setIsOpen} /> */}
        
        {
          isOpen &&
          <ModalComponent isOpen={isOpen} onClose={setIsOpen}>
            <DictionaryContent />
          </ModalComponent>
        }
        {children}

        <Footer isDarkMode={isDarkMode} />

        {/* <Sidebar isDarkMode={isDarkMode} isOpen={isOpen} setIsOpen={setIsOpen} /> */}
          
        <GoToTop />
      </main>
    //   }
    // </>
  )
}

export default Wrapper;