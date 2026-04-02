import React from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { clearSessionStorage, getStoredUserProfile, getStoredUserRole } from "./landlordData";

const sections = [
  { slug: "", label: "Overview", note: "Performance snapshot" },
  { slug: "/pg", label: "Properties", note: "Listings and pricing" },
  { slug: "/booking", label: "Bookings", note: "Requests and status" },
  { slug: "/payments", label: "Payments", note: "Revenue and payouts" },
  { slug: "/reviews", label: "Reviews", note: "Ratings and replies" },
];

const AdminSidebar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const profile = getStoredUserProfile();
  const role = getStoredUserRole();
  const basePath = location.pathname.startsWith("/admin") ? "/admin" : "/landlord";

  const isActive = (path) =>
    path === basePath ? location.pathname === basePath : location.pathname.startsWith(path);

  const handleLogout = () => {
    clearSessionStorage();
    navigate("/", { replace: true });
  };

  return (
    <aside className="sticky top-4 hidden max-h-[calc(100vh-2rem)] w-80 shrink-0 overflow-y-auto rounded-[2rem] bg-gradient-to-b from-slate-900 via-indigo-950 to-indigo-700 p-6 text-white shadow-2xl shadow-slate-300 lg:flex lg:flex-col">
      <div>
        <p className="text-sm font-semibold uppercase tracking-[0.35em] text-indigo-200">
          {role === "admin" ? "Admin Workspace" : "Landlord Workspace"}
        </p>
        <h2 className="mt-4 text-3xl font-bold leading-tight">Control your property business from one dashboard</h2>
        <p className="mt-3 text-sm leading-7 text-slate-200">
          Keep occupancy, listing quality, guest requests, payments, and review follow-ups visible in a cleaner daily workflow.
        </p>
      </div>

      <div className="mt-8 rounded-3xl border border-white/10 bg-white/10 p-5 backdrop-blur-sm">
        <p className="text-xs uppercase tracking-[0.25em] text-indigo-200">Account</p>
        <p className="mt-2 text-lg font-semibold text-white">{profile?.fullName || profile?.email || "Landlord"}</p>
        <p className="mt-1 text-sm text-slate-200">{role === "admin" ? "Admin privileges" : "Owner access"}</p>
      </div>

      <nav className="mt-8 flex-1 space-y-3 pb-4">
        {sections.map((item) => {
          const path = `${basePath}${item.slug}`;

          return (
            <Link
              key={path}
              to={path}
              className={`block rounded-3xl px-4 py-4 transition ${
                isActive(path)
                  ? "bg-white text-slate-900 shadow-lg shadow-slate-900/20"
                  : "border border-white/10 bg-white/5 text-slate-100 hover:bg-white/10"
              }`}
            >
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-semibold">{item.label}</p>
                  <p className={`mt-1 text-xs ${isActive(path) ? "text-slate-500" : "text-slate-300"}`}>{item.note}</p>
                </div>
                <span className={`h-2.5 w-2.5 rounded-full ${isActive(path) ? "bg-indigo-600" : "bg-white/40"}`} />
              </div>
            </Link>
          );
        })}
      </nav>

      <div className="mt-4 rounded-3xl border border-white/10 bg-white/10 p-5">
        <p className="text-sm font-semibold">Session safety</p>
        <p className="mt-2 text-sm text-slate-200">Sign out after updates if you are using a shared machine or an office device.</p>
        <button
          type="button"
          onClick={handleLogout}
          className="mt-5 w-full rounded-2xl bg-white px-4 py-3 text-sm font-semibold text-slate-900 transition hover:bg-slate-100"
        >
          Logout
        </button>
      </div>
    </aside>
  );
};

export default AdminSidebar;
