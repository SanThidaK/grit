"use client";

import { useState } from "react";

const Profile = ({
  onLogin,
}: {
  onLogin?: (user: any) => void;
}) => {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const handleLogout = async () => {
    const puter = (window as any).puter;
    await puter.auth.signOut();
    setUser(null);
    onLogin?.(null);
  };

  if (loading) return <p>Loading...</p>;

  return user && 
    <div className="min-h-screen bg-gradient-to-br from-rose-950 via-slate-950 to-purple-900 flex flex-col items-center justify-center p-3 gap-6">
      <h1 className="text-6xl sm:text-7xl md:text-8xl font-light bg-gradient-to-r from-blue-500 via-rose-500 to-indigo-500 bg-clip-text text-transparent text-center leading-[1.2]">
        Logged in as <strong>{user.username}</strong>
      </h1>
      <button 
        className="flex px-6 py-3 bg-gradient-to-r from-rose-500 to-purple-500 hover:opacity-80 text-white font-semibold rounded-lg transition cursor-pointer"
        onClick={handleLogout}
      >
        Sign out
      </button>
    </div>
}
export default Profile;