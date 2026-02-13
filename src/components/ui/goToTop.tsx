"use client";

import { useEffect, useState } from "react";

const GoToTop = () => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setVisible(window.scrollY > 300);
    };
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  if (!visible) return null;

  return (
    <button
      onClick={scrollToTop}
      aria-label="Go to top"
      className="
        fixed bottom-6 right-10 z-50
        h-12 w-12 rounded-full
        bg-neutral-900 text-white
        shadow-lg
        hover:bg-neutral-800
        transition
      "
    >
      ↑
    </button>
  );
}
export default GoToTop;