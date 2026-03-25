// AdminSidebar.jsx
import React from "react";
import { Outlet, Link } from "react-router-dom";

export default function AdminSidebar() {
  return (
    <div className="flex">
      <aside className="w-64 bg-gray-800 text-white min-h-screen p-4">
        <h2 className="text-xl font-bold mb-4">Admin Panel</h2>
        <nav className="flex flex-col space-y-2">
          <Link to="/admin/booking" className="hover:bg-gray-700 p-2 rounded">
            Bookings
          </Link>
          {/* Add more admin links here */}
        </nav>
      </aside>
      <main className="flex-1 p-6 bg-gray-50">
        <Outlet />
      </main>
    </div>
  );
}