import React from "react";
import { Outlet, useNavigate } from "react-router-dom";

export const UserNavbar = () => {
  const navigate = useNavigate();

  return (
    <div className="bg-gray-50 min-h-screen font-sans">

      {/* 🔷 ONLY NAVBAR */}
      <header className="flex justify-between items-center px-12 py-5 bg-white shadow-sm rounded-b-2xl">
        
        {/* Logo */}
        <h1
          className="text-2xl font-bold cursor-pointer"
          onClick={() => navigate("/user")}
        >
          PG <span className="text-indigo-600">Finder</span>
        </h1>

        {/* Menu */}
        <nav className="flex items-center gap-10 text-gray-700 font-medium">
          <span
            onClick={() => navigate("/user/browse")}
            className="cursor-pointer hover:text-indigo-500"
          >
            Browse
          </span>
          <span
            onClick={() => navigate("/user/pgname")}
            className="cursor-pointer hover:text-indigo-500"
          >
            PG Name
          </span>

          <span
            onClick={() => navigate("/user/booking")}
            className="cursor-pointer hover:text-indigo-500"
          >
            Booking
          </span>

          
           
        
        </nav>

        {/* Logout */}
        <button
          onClick={() => {
            localStorage.clear();
            navigate("/login");
          }}
          className="px-5 py-2 rounded-lg bg-gray-100 text-indigo-600 font-semibold"
        >
          Logout
        </button>
      </header>

      {/* 🔥 CHILD PAGE WILL LOAD HERE */}
      <Outlet />
    </div>
  );
};
export default UserNavbar;