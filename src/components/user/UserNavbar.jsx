import React from "react";
import { Outlet, useNavigate } from "react-router-dom";

export const UserNavbar = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gray-50 font-sans">
      <header className="flex justify-between items-center px-12 py-5 bg-white shadow-sm rounded-b-2xl">
        <h1
          className="cursor-pointer text-2xl font-bold"
          onClick={() => navigate("/user")}
        >
          PG <span className="text-indigo-600">Finder</span>
        </h1>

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

        <button
          onClick={() => {
            localStorage.clear();
            navigate("/", { replace: true });
          }}
          className="px-5 py-2 rounded-lg bg-gray-100 text-indigo-600 font-semibold"
        >
          Logout
        </button>
      </header>

      <Outlet />
    </div>
  );
};

export default UserNavbar;
