import React, { useEffect, useMemo, useState } from "react";
import { formatDate, getLocalBookings, getReviews } from "./landlordData";
import { fetchPlatformMembers, getAdminListingsCatalog, getPlatformMembers, platformMembersUpdatedEvent, setPlatformMemberRole, setPlatformMemberStatus } from "./adminPlatformData";

const roleOptions = [
  { value: "user", label: "User" },
  { value: "owner", label: "Landlord" },
  { value: "admin", label: "Admin" },
];

const AdminControl = () => {
  const [members, setMembers] = useState(() => getPlatformMembers());

  useEffect(() => {
    const sync = async () => setMembers(await fetchPlatformMembers());
    sync();
    window.addEventListener(platformMembersUpdatedEvent, sync);
    window.addEventListener("focus", sync);
    return () => {
      window.removeEventListener(platformMembersUpdatedEvent, sync);
      window.removeEventListener("focus", sync);
    };
  }, []);

  const users = useMemo(() => members.filter((member) => member.role === "user"), [members]);
  const landlords = useMemo(() => members.filter((member) => member.role === "owner"), [members]);
  const admins = useMemo(() => members.filter((member) => member.role === "admin"), [members]);
  const listings = getAdminListingsCatalog();
  const bookings = getLocalBookings();
  const reviews = getReviews();
  const signals = useMemo(() => ({
    blocked: members.filter((member) => member.status === "Blocked").length,
    pendingBookings: bookings.filter((booking) => String(booking.status || "") === "Pending").length,
    lowReviews: reviews.filter((review) => Number(review.rating || 0) <= 2).length,
    reviewListings: listings.filter((listing) => listing.moderationStatus !== "Approved").length,
  }), [bookings, listings, members, reviews]);

  const updateRole = (memberId, role) => {
    setPlatformMemberRole(memberId, role);
    setPlatformMemberStatus(memberId, { status: role === "owner" ? "Approved" : "Active" });
  };

  return (
    <div className="space-y-6">
      <section className="rounded-[1.75rem] border border-slate-100 bg-white p-6 shadow-lg shadow-slate-100 lg:p-7">
        <p className="text-sm font-semibold uppercase tracking-[0.3em] text-sky-600">System Control</p>
        <h2 className="mt-3 text-2xl font-bold text-slate-900">Control roles, manage data, and monitor overall system</h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-3xl bg-slate-50 p-5"><p className="text-xs uppercase tracking-[0.25em] text-slate-400">Admins</p><p className="mt-2 text-3xl font-bold text-slate-900">{admins.length}</p></div>
          <div className="rounded-3xl bg-slate-50 p-5"><p className="text-xs uppercase tracking-[0.25em] text-slate-400">Users</p><p className="mt-2 text-3xl font-bold text-slate-900">{users.length}</p></div>
          <div className="rounded-3xl bg-slate-50 p-5"><p className="text-xs uppercase tracking-[0.25em] text-slate-400">Landlords</p><p className="mt-2 text-3xl font-bold text-slate-900">{landlords.length}</p></div>
          <div className="rounded-3xl bg-slate-50 p-5"><p className="text-xs uppercase tracking-[0.25em] text-slate-400">Blocked accounts</p><p className="mt-2 text-3xl font-bold text-slate-900">{signals.blocked}</p></div>
        </div>
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
        <div className="rounded-[1.75rem] border border-slate-100 bg-white p-6 shadow-lg shadow-slate-100 lg:p-7">
          <p className="text-sm font-semibold uppercase tracking-[0.25em] text-sky-600">Role controls</p>
          <h3 className="mt-2 text-xl font-bold text-slate-900">Update roles without leaving the dashboard</h3>
          <div className="mt-6 space-y-4">
            {members.map((member) => (
              <div key={member.id} className="rounded-3xl border border-slate-100 bg-slate-50 p-5">
                <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                  <div>
                    <p className="text-lg font-semibold text-slate-900">{member.name}</p>
                    <p className="mt-1 text-sm text-slate-500">{member.email}</p>
                    <p className="mt-2 text-sm text-slate-500">Last active {formatDate(member.lastActiveAt)}</p>
                  </div>
                  <div className="flex flex-wrap items-center gap-3">
                    <select value={member.role} onChange={(event) => updateRole(member.id, event.target.value)} className="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 outline-none transition focus:border-sky-400">
                      {roleOptions.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
                    </select>
                    <button type="button" onClick={() => setPlatformMemberStatus(member.id, { status: member.status === "Blocked" ? "Active" : "Blocked" })} className="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100">
                      {member.status === "Blocked" ? "Mark active" : "Block"}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-6">
          <div className="rounded-[1.75rem] border border-slate-100 bg-white p-6 shadow-lg shadow-slate-100 lg:p-7">
            <p className="text-sm font-semibold uppercase tracking-[0.25em] text-sky-600">Data registry</p>
            <h3 className="mt-2 text-xl font-bold text-slate-900">Modules visible to admin</h3>
            <div className="mt-6 space-y-3 text-sm text-slate-600">
              <div className="rounded-2xl bg-slate-50 p-4"><span className="font-semibold text-slate-900">Users:</span> {users.length} accounts</div>
              <div className="rounded-2xl bg-slate-50 p-4"><span className="font-semibold text-slate-900">Landlords:</span> {landlords.length} accounts</div>
              <div className="rounded-2xl bg-slate-50 p-4"><span className="font-semibold text-slate-900">PG listings:</span> {listings.length} records</div>
              <div className="rounded-2xl bg-slate-50 p-4"><span className="font-semibold text-slate-900">Bookings:</span> {bookings.length} requests</div>
              <div className="rounded-2xl bg-slate-50 p-4"><span className="font-semibold text-slate-900">Reviews:</span> {reviews.length} comments</div>
            </div>
          </div>

          <div className="rounded-[1.75rem] bg-gradient-to-br from-slate-950 via-sky-950 to-cyan-700 p-6 text-white shadow-xl shadow-slate-200 lg:p-7">
            <p className="text-sm font-semibold uppercase tracking-[0.25em] text-cyan-200">System watch</p>
            <h3 className="mt-2 text-xl font-bold">Signals that need attention</h3>
            <div className="mt-6 space-y-3 text-sm leading-6 text-slate-100">
              <div className="rounded-2xl border border-white/10 bg-white/10 p-4">{signals.pendingBookings} bookings are still pending.</div>
              <div className="rounded-2xl border border-white/10 bg-white/10 p-4">{signals.lowReviews} low-rated reviews may need moderation.</div>
              <div className="rounded-2xl border border-white/10 bg-white/10 p-4">{signals.reviewListings} listings are marked for quality checks.</div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default AdminControl;


