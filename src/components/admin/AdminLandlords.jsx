import React, { useEffect, useMemo, useState } from "react";
import { formatDate } from "./landlordData";
import { fetchAdminLandlords, getAdminLandlords, getAdminListingsCatalog, platformMembersUpdatedEvent, setPlatformMemberStatus } from "./adminPlatformData";

const badgeClass = {
  Approved: "bg-emerald-50 text-emerald-700",
  Pending: "bg-amber-50 text-amber-700",
  Blocked: "bg-rose-50 text-rose-700",
};

const AdminLandlords = () => {
  const [landlords, setLandlords] = useState(() => getAdminLandlords());
  const [listings, setListings] = useState(() => getAdminListingsCatalog());

  useEffect(() => {
    const sync = async () => {
      setLandlords(await fetchAdminLandlords());
      setListings(getAdminListingsCatalog());
    };
    sync();
    window.addEventListener(platformMembersUpdatedEvent, sync);
    window.addEventListener("focus", sync);
    return () => {
      window.removeEventListener(platformMembersUpdatedEvent, sync);
      window.removeEventListener("focus", sync);
    };
  }, []);

  const rows = useMemo(() => landlords.map((landlord) => {
    const listingCount = listings.filter((listing) => String(listing.ownerName || "").trim().toLowerCase() === String(landlord.name || "").trim().toLowerCase()).length;
    return { ...landlord, listingCount: Math.max(listingCount, Number(landlord.managedListings || 0)) };
  }), [landlords, listings]);

  return (
    <div className="space-y-6">
      <section className="rounded-[1.75rem] border border-slate-100 bg-white p-6 shadow-lg shadow-slate-100 lg:p-7">
        <p className="text-sm font-semibold uppercase tracking-[0.3em] text-sky-600">Manage Landlords</p>
        <h2 className="mt-3 text-2xl font-bold text-slate-900">View landlords, approve accounts, and block risky owners</h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-3xl bg-slate-50 p-5"><p className="text-xs uppercase tracking-[0.25em] text-slate-400">Total landlords</p><p className="mt-2 text-3xl font-bold text-slate-900">{rows.length}</p></div>
          <div className="rounded-3xl bg-slate-50 p-5"><p className="text-xs uppercase tracking-[0.25em] text-slate-400">Pending approvals</p><p className="mt-2 text-3xl font-bold text-slate-900">{rows.filter((row) => row.status === "Pending").length}</p></div>
          <div className="rounded-3xl bg-slate-50 p-5"><p className="text-xs uppercase tracking-[0.25em] text-slate-400">Blocked landlords</p><p className="mt-2 text-3xl font-bold text-slate-900">{rows.filter((row) => row.status === "Blocked").length}</p></div>
          <div className="rounded-3xl bg-slate-50 p-5"><p className="text-xs uppercase tracking-[0.25em] text-slate-400">Managed listings</p><p className="mt-2 text-3xl font-bold text-slate-900">{rows.reduce((sum, row) => sum + row.listingCount, 0)}</p></div>
        </div>
      </section>

      <section className="grid gap-4 xl:grid-cols-2">
        {rows.map((landlord) => (
          <article key={landlord.id} className="rounded-[1.75rem] border border-slate-100 bg-white p-6 shadow-lg shadow-slate-100">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.25em] text-sky-600">Landlord account</p>
                <h3 className="mt-3 text-2xl font-bold text-slate-900">{landlord.name}</h3>
                <p className="mt-2 text-sm text-slate-500">{landlord.email}</p>
              </div>
              <span className={`rounded-full px-3 py-1 text-sm font-semibold ${badgeClass[landlord.status] || "bg-slate-100 text-slate-600"}`}>{landlord.status}</span>
            </div>
            <div className="mt-5 grid gap-3 rounded-3xl bg-slate-50 p-5 text-sm text-slate-600 sm:grid-cols-2">
              <p><span className="font-semibold text-slate-900">City:</span> {landlord.city}</p>
              <p><span className="font-semibold text-slate-900">Joined:</span> {formatDate(landlord.joinedAt)}</p>
              <p><span className="font-semibold text-slate-900">Listings:</span> {landlord.listingCount}</p>
              <p><span className="font-semibold text-slate-900">Last active:</span> {formatDate(landlord.lastActiveAt)}</p>
            </div>
            <div className="mt-5 flex flex-wrap gap-3">
              <button type="button" onClick={() => setPlatformMemberStatus(landlord.id, { status: "Approved" })} className="rounded-full border border-emerald-200 bg-emerald-50 px-4 py-2 text-sm font-semibold text-emerald-700 transition hover:bg-emerald-100">
                Approve landlord
              </button>
              <button type="button" onClick={() => setPlatformMemberStatus(landlord.id, { status: landlord.status === "Blocked" ? "Approved" : "Blocked" })} className={`rounded-full px-4 py-2 text-sm font-semibold transition ${landlord.status === "Blocked" ? "border border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100" : "border border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100"}`}>
                {landlord.status === "Blocked" ? "Unblock landlord" : "Block landlord"}
              </button>
            </div>
          </article>
        ))}
      </section>
    </div>
  );
};

export default AdminLandlords;


