import React, { useContext } from "react";
import { CheckCircle, LogOut } from "lucide-react";
import { AuthContext } from "../context/AuthContext";

export default function Navbar() {
  const { user, logout } = useContext(AuthContext);
  return (
    <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          <div className="flex items-center gap-2 font-bold text-xl text-gray-800"><div className="bg-blue-600 p-1.5 rounded-lg text-white"><CheckCircle size={20}/></div>AMS</div>
          {user && (
            <div className="flex items-center gap-4">
                <div className="text-right hidden sm:block"><p className="text-sm font-semibold">{user.name}</p><p className="text-xs text-blue-600 uppercase font-bold">{user.role}</p></div>
                <button onClick={logout} className="text-gray-500 hover:text-red-600 p-2"><LogOut size={20}/></button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}