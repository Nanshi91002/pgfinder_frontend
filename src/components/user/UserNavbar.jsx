import React from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { clearSessionStorage } from "../admin/landlordData";

const navLinkClassName = ({ isActive }) =>
  `rounded-2xl px-4 py-2 text-sm font-semibold transition ${isActive ? "bg-slate-900 text-white" : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"}`;

export const UserNavbar = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-4 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
          <button
            type="button"
            className="text-left text-2xl font-bold text-slate-900"
            onClick={() => navigate("/user/browse")}
          >
            PG <span className="text-indigo-600">Finder</span>
          </button>

          <nav className="flex flex-wrap items-center gap-2">
            <NavLink to="/user/browse" end className={navLinkClassName}>Browse PG</NavLink>
            <NavLink to="/user/booking" className={navLinkClassName}>My Bookings</NavLink>
            <NavLink to="/user/profile" className={navLinkClassName}>Profile</NavLink>
            <button
              type="button"
              onClick={() => {
                clearSessionStorage();
                navigate("/", { replace: true });
              }}
              className="rounded-2xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"
            >
              Logout
            </button>
          </nav>
        </div>
      </header>

      <Outlet />
    </div>
  );
};

export default UserNavbar;
