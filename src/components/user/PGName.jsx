import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  getFacilityList,
  getLandlordListings,
  getListingReviewSummary,
  landlordListingsUpdatedEvent,
} from "../admin/landlordData";
import { saveSelectedUserPg } from "./userPgDetailsData";

const getActiveListings = () =>
  getLandlordListings().filter((listing) => String(listing.status || "Active").toLowerCase() === "active");

const PGName = () => {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [listings, setListings] = useState(() => getActiveListings());

  useEffect(() => {
    const syncListings = () => {
      setListings(getActiveListings());
    };

    const handleStorage = (event) => {
      if (event.key === "pgfinder.landlord.listings") {
        syncListings();
      }
    };

    window.addEventListener(landlordListingsUpdatedEvent, syncListings);
    window.addEventListener("storage", handleStorage);
    window.addEventListener("focus", syncListings);

    return () => {
      window.removeEventListener(landlordListingsUpdatedEvent, syncListings);
      window.removeEventListener("storage", handleStorage);
      window.removeEventListener("focus", syncListings);
    };
  }, []);

  const openDetails = (listing) => {
    saveSelectedUserPg(listing);
    navigate(`/user/pg/${encodeURIComponent(String(listing._id))}`, { state: { selectedPG: listing } });
  };

  const filteredListings = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) {
      return listings;
    }

    return listings.filter((listing) =>
      [listing.name, listing.location, listing.address, listing.contactNumber]
        .filter(Boolean)
        .some((value) => value.toLowerCase().includes(query))
    );
  }, [listings, search]);

  return (
    <div className="bg-slate-50 px-4 py-8 lg:px-8">
      <div className="mx-auto max-w-6xl space-y-6">
        <section className="rounded-[1.75rem] bg-white p-6 shadow-lg shadow-slate-100">
          <p className="text-sm font-semibold uppercase tracking-[0.3em] text-indigo-600">PG Names</p>
          <h2 className="mt-3 text-2xl font-bold text-slate-900">Browse landlord-added properties by name</h2>
          <p className="mt-2 text-sm text-slate-600">
            Click any PG to open its full details page with address, facilities, rules, reviews, and booking access.
          </p>

          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search by PG name, city, address, or contact"
            className="mt-5 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
          />
        </section>

        <section className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {filteredListings.map((listing) => {
            const reviewSummary = getListingReviewSummary(listing);

            return (
              <article
                key={listing._id}
                className="overflow-hidden rounded-[1.5rem] border border-slate-100 bg-white shadow-md shadow-slate-100"
              >
                <button
                  type="button"
                  onClick={() => openDetails(listing)}
                  className="aspect-[4/3] w-full overflow-hidden bg-slate-100 text-left"
                >
                  <img src={listing.image} alt={listing.name} className="h-full w-full object-cover" />
                </button>

                <div className="p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <button
                        type="button"
                        onClick={() => openDetails(listing)}
                        className="text-left text-lg font-semibold text-slate-900 transition hover:text-indigo-700"
                      >
                        {listing.name}
                      </button>
                      <p className="mt-1 text-sm text-slate-500">{listing.location}</p>
                    </div>
                    <span className="rounded-full bg-amber-50 px-3 py-1 text-sm font-semibold text-amber-700">
                      {Number(reviewSummary.averageRating || 0).toFixed(1)} / 5
                    </span>
                  </div>

                  <p className="mt-3 text-sm text-slate-600">{listing.address}</p>

                  <div className="mt-4 flex flex-wrap gap-2">
                    {getFacilityList(listing).slice(0, 4).map((facility) => (
                      <span
                        key={`${listing._id}-${facility}`}
                        className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700"
                      >
                        {facility}
                      </span>
                    ))}
                  </div>

                  <div className="mt-4 rounded-2xl bg-slate-50 p-4 text-sm text-slate-600">
                    <p><span className="font-semibold text-slate-900">Rent:</span> INR {Number(listing.rent || 0).toLocaleString("en-IN")}</p>
                    <p className="mt-2"><span className="font-semibold text-slate-900">Contact:</span> {listing.contactNumber || "Not available"}</p>
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => openDetails(listing)}
                      className="rounded-2xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700 transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700"
                    >
                      View Details
                    </button>
                    <button
                      type="button"
                      onClick={() => navigate("/user/booking", { state: { selectedPG: listing, bookingRequestId: Date.now() } })}
                      className="rounded-2xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white transition hover:bg-indigo-600"
                    >
                      Book This PG
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </section>

        {filteredListings.length === 0 ? (
          <div className="rounded-[1.75rem] border border-dashed border-slate-200 bg-white p-10 text-center">
            <h3 className="text-xl font-semibold text-slate-900">No properties found</h3>
            <p className="mt-2 text-sm text-slate-500">Add an active property from the landlord dashboard or change the search text.</p>
          </div>
        ) : null}
      </div>
    </div>
  );
};

export default PGName;

