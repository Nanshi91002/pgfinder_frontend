import React, { useEffect, useMemo, useState } from "react";
import { formatDate, getLocalBookings, getReviews } from "./landlordData";
import { fetchAdminUsers, getAdminUsers, platformMembersUpdatedEvent, removePlatformMember, setPlatformMemberStatus } from "./adminPlatformData";

const badgeClass = {
  Active: "bg-emerald-50 text-emerald-700",
  Blocked: "bg-rose-50 text-rose-700",
};

const AdminUsers = () => {
  const [users, setUsers] = useState(() => getAdminUsers());

  useEffect(() => {
    const sync = async () => setUsers(await fetchAdminUsers());
    sync();
    window.addEventListener(platformMembersUpdatedEvent, sync);
    window.addEventListener("focus", sync);
    return () => {
      window.removeEventListener(platformMembersUpdatedEvent, sync);
      window.removeEventListener("focus", sync);
    };
  }, []);

  const rows = useMemo(() => {
    const bookings = getLocalBookings();
    const reviews = getReviews();
    return users.map((user) => {
      const email = String(user.email || "").toLowerCase();
      const bookingCount = bookings.filter((booking) => String(booking.userId || "") === user.id || String(booking.userEmail || "").toLowerCase() === email).length;
      const reviewCount = reviews.filter((review) => String(review.userId || "") === user.id || String(review.userEmail || "").toLowerCase() === email).length;
      return { ...user, bookingCount, reviewCount };
    });
  }, [users]);

  const blockedCount = rows.filter((row) => row.status === "Blocked").length;
  const mostActive = [...rows].sort((left, right) => (right.bookingCount + right.reviewCount) - (left.bookingCount + left.reviewCount))[0];

  return (
    <div className="space-y-6">
      <section className="rounded-[1.75rem] border border-slate-100 bg-white p-6 shadow-lg shadow-slate-100 lg:p-7">
        <p className="text-sm font-semibold uppercase tracking-[0.3em] text-sky-600">Manage Users</p>
        <h2 className="mt-3 text-2xl font-bold text-slate-900">View users, block suspicious accounts, and check user activity</h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-3xl bg-slate-50 p-5"><p className="text-xs uppercase tracking-[0.25em] text-slate-400">Total users</p><p className="mt-2 text-3xl font-bold text-slate-900">{rows.length}</p></div>
          <div className="rounded-3xl bg-slate-50 p-5"><p className="text-xs uppercase tracking-[0.25em] text-slate-400">Blocked users</p><p className="mt-2 text-3xl font-bold text-slate-900">{blockedCount}</p></div>
          <div className="rounded-3xl bg-slate-50 p-5"><p className="text-xs uppercase tracking-[0.25em] text-slate-400">Bookings tracked</p><p className="mt-2 text-3xl font-bold text-slate-900">{rows.reduce((sum, row) => sum + row.bookingCount, 0)}</p></div>
          <div className="rounded-3xl bg-slate-50 p-5"><p className="text-xs uppercase tracking-[0.25em] text-slate-400">Most active</p><p className="mt-2 text-xl font-bold text-slate-900">{mostActive?.name || "No activity"}</p></div>
        </div>
      </section>

      <section className="grid gap-4 xl:grid-cols-2">
        {rows.map((user) => (
          <article key={user.id} className="rounded-[1.75rem] border border-slate-100 bg-white p-6 shadow-lg shadow-slate-100">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.25em] text-sky-600">User account</p>
                <h3 className="mt-3 text-2xl font-bold text-slate-900">{user.name}</h3>
                <p className="mt-2 text-sm text-slate-500">{user.email}</p>
              </div>
              <span className={`rounded-full px-3 py-1 text-sm font-semibold ${badgeClass[user.status] || "bg-slate-100 text-slate-600"}`}>{user.status}</span>
            </div>
            <div className="mt-5 grid gap-3 rounded-3xl bg-slate-50 p-5 text-sm text-slate-600 sm:grid-cols-2">
              <p><span className="font-semibold text-slate-900">Joined:</span> {formatDate(user.joinedAt)}</p>
              <p><span className="font-semibold text-slate-900">Last active:</span> {formatDate(user.lastActiveAt)}</p>
              <p><span className="font-semibold text-slate-900">Bookings:</span> {user.bookingCount}</p>
              <p><span className="font-semibold text-slate-900">Reviews:</span> {user.reviewCount}</p>
              <p className="sm:col-span-2"><span className="font-semibold text-slate-900">Contact no:</span> {user.phone || "Not added"}</p>
            </div>
            <div className="mt-5 flex flex-wrap gap-3">
              <button type="button" onClick={() => setPlatformMemberStatus(user.id, { status: user.status === "Blocked" ? "Active" : "Blocked" })} className={`rounded-full px-4 py-2 text-sm font-semibold transition ${user.status === "Blocked" ? "border border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100" : "border border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100"}`}>
                {user.status === "Blocked" ? "Unblock user" : "Block user"}
              </button>
              <button type="button" onClick={() => removePlatformMember(user.id)} className="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50">
                Remove user
              </button>
            </div>
          </article>
        ))}
      </section>
    </div>
  );
};

export default AdminUsers;
