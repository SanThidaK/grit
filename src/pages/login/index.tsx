"use client";

import { Loader } from "lucide-react";
import { useEffect, useState } from "react";

export default function Login({
  onLogin,
}: {
  onLogin?: (user: any) => void;
}) {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkAuth = async () => {
      const puter = (window as any).puter;
      if (!puter?.auth) return setTimeout(checkAuth, 500);
      try {
        const currentUser = await puter.auth.getUser();
        setUser(currentUser);
        localStorage.setItem("user", JSON.stringify(currentUser));
        onLogin?.(currentUser);
      } catch {
        setUser(null);
      } finally {
        setLoading(false);
      }
    };
    checkAuth();
  }, [onLogin]);

  const handleLogin = async () => {
    const puter = (window as any).puter;
    await puter.auth.signIn();
    const currentUser = await puter.auth.getUser();
    setUser(currentUser);
    onLogin?.(currentUser);
  };

  const handleLogout = async () => {
    const puter = (window as any).puter;
    await puter.auth.signOut();
    setUser(null);
    onLogin?.(null);
  };

  if (loading) return <div className="flex flex-col items-center justify-center min-h-screen">
    <Loader className="mt-2 animate-spin text-gray-500" size={30} />
  </div>;

  return user ? 
    <div className="flex flex-col items-center gap-2">
      <p className="text-gray-600">
        Logged in as <strong>{user.name}</strong>
      </p>
      <button
        onClick={handleLogout}
        className="px-3 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600"
      >
        Sign out
      </button>
    </div>
    : 
    <div className="min-h-screen bg-gradient-to-br from-rose-950 via-slate-950 to-purple-900 flex flex-col items-center justify-center p-3 gap-6">
      <h1 className="text-6xl sm:text-7xl md:text-8xl font-light bg-gradient-to-r from-blue-500 via-rose-500 to-indigo-500 bg-clip-text text-transparent text-center leading-[1.2]">
        Sign in to use AI Text-to-Speech
      </h1>
      <button 
        className="flex px-6 py-3 bg-gradient-to-r from-rose-500 to-purple-500 hover:opacity-80 text-white font-semibold rounded-lg transition cursor-pointer"
        onClick={handleLogin}
      >
        Sign in with Puter
      </button>
    </div>;
}
