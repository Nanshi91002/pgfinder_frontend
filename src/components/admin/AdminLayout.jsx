import React, { useEffect, useState } from "react";
import { Link, Outlet, useLocation } from "react-router-dom";
import AdminSidebar from "./AdminSidebar";
import { getStoredUserProfile, getStoredUserRole } from "./landlordData";
import { adminWorkspaceSections, landlordWorkspaceSections } from "./adminPlatformData";

const AdminLayout = () => {
  const location = useLocation();
  const [profile, setProfile] = useState(() => getStoredUserProfile());
  const [role, setRole] = useState(() => getStoredUserRole());

  useEffect(() => {
    setProfile(getStoredUserProfile());
    setRole(getStoredUserRole());
  }, [location.pathname]);

  const basePath = location.pathname.startsWith("/admin") ? "/admin" : "/landlord";
  const isAdminView = basePath === "/admin";
  const sections = isAdminView ? adminWorkspaceSections : landlordWorkspaceSections;
  const displayName = profile?.fullName || profile?.email || (isAdminView ? "Admin" : "Landlord");

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <div className="absolute inset-x-0 top-0 -z-10 h-[34rem] bg-[radial-gradient(circle_at_top,_rgba(99,102,241,0.18),_transparent_38%),radial-gradient(circle_at_top_right,_rgba(236,72,153,0.14),_transparent_32%),linear-gradient(to_bottom,_#ffffff,_#f8fafc)]" />
      <div className="mx-auto flex min-h-screen max-w-[1600px] gap-6 px-4 py-4 lg:px-6 lg:py-6">
        <AdminSidebar />
        <main className="min-w-0 flex-1 rounded-[2rem] border border-white/70 bg-white/85 p-5 shadow-2xl shadow-slate-200 backdrop-blur sm:p-6 lg:p-8">
          <div className={`rounded-[1.75rem] px-6 py-6 text-white shadow-xl shadow-slate-200 lg:px-8 ${isAdminView ? "bg-gradient-to-r from-slate-950 via-sky-950 to-cyan-700" : "bg-gradient-to-r from-slate-900 via-indigo-950 to-indigo-700"}`}>
            <div className="flex flex-col gap-5 xl:flex-row xl:items-center xl:justify-between">
              <div>
                <p className={`text-sm font-semibold uppercase tracking-[0.35em] ${isAdminView ? "text-cyan-200" : "text-indigo-200"}`}>{role === "admin" ? "Admin Workspace" : "Landlord Workspace"}</p>
                <h1 className="mt-3 text-3xl font-bold leading-tight">{isAdminView ? "Monitor the entire PG Finder system from a real admin dashboard" : "Manage your PG listings, bookings, payments, and guest experience"}</h1>
                <p className="mt-2 max-w-2xl text-sm leading-7 text-slate-200">{isAdminView ? "The admin workspace covers users, landlords, PG listings, bookings, reviews, payments, roles, and system health so it looks and behaves differently from the landlord panel." : "This dashboard keeps property operations in one place so you can update inventory, respond to bookings, track money flow, and stay on top of reviews without switching screens."}</p>
              </div>
              <div className="grid gap-3 sm:grid-cols-2 xl:min-w-[25rem]">
                <div className="rounded-2xl border border-white/10 bg-white/10 px-5 py-4 text-sm backdrop-blur-sm">
                  <p className={`text-xs uppercase tracking-[0.25em] ${isAdminView ? "text-cyan-200" : "text-indigo-200"}`}>Signed in as</p>
                  <p className="mt-2 text-lg font-semibold text-white">{displayName}</p>
                  <p className="mt-1 text-slate-200">{isAdminView ? "Admin access enabled" : "Landlord access enabled"}</p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-white/10 px-5 py-4 text-sm backdrop-blur-sm">
                  <p className={`text-xs uppercase tracking-[0.25em] ${isAdminView ? "text-cyan-200" : "text-indigo-200"}`}>Today</p>
                  <p className="mt-2 text-lg font-semibold text-white">{new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })}</p>
                  <p className="mt-1 text-slate-200">{isAdminView ? "Platform operations and moderation" : "Keep operations moving smoothly"}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6 flex gap-3 overflow-x-auto pb-1 lg:hidden">
            {sections.map((item) => {
              const target = `${basePath}${item.slug}`;
              const isActive = target === basePath ? location.pathname === basePath : location.pathname.startsWith(target);
              return <Link key={target} to={target} className={`whitespace-nowrap rounded-full px-4 py-2 text-sm font-semibold transition ${isActive ? "bg-slate-900 text-white" : "border border-slate-200 bg-white text-slate-700"}`}>{item.label}</Link>;
            })}
          </div>

          <div className="mt-6"><Outlet /></div>
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
