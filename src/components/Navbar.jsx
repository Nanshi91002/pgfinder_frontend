import React from "react";

export default function Navbar() {
  return (
    <header className="flex justify-between items-center px-16 py-5 bg-white shadow-sm">

      {/* Logo */}
      <h1 className="text-xl font-bold text-indigo-600">PG Finder</h1>

      {/* Left Menu */}
      <nav className="hidden md:flex gap-8 text-sm text-gray-600">
        <a href="#" className="hover:text-indigo-600">Home</a>
        <a href="#" className="hover:text-indigo-600">Browse</a>
        <a href="#" className="hover:text-indigo-600">Register</a>
        <a href="#" className="hover:text-indigo-600">Login</a>
      </nav>

      {/* Right Buttons */}
      <div className="flex gap-4">
        <button className="px-5 py-2 border border-indigo-500 text-indigo-600 rounded-lg hover:bg-indigo-50">
          Login
        </button>

        <button className="px-5 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700">
          Sign Up
        </button>
      </div>

    </header>
  );
}