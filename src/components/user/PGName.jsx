import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  getLandlordListings,
  getFacilityList,
  landlordListingsUpdatedEvent,
} from "../admin/landlordData";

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
            This page uses the same live property list as the user dashboard, so newly added active properties appear here too.
          </p>

          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search by PG name, city, address, or contact"
            className="mt-5 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
          />
        </section>

        <section className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {filteredListings.map((listing) => (
            <article
              key={listing._id}
              className="overflow-hidden rounded-[1.5rem] border border-slate-100 bg-white shadow-md shadow-slate-100"
            >
              <div className="aspect-[4/3] w-full overflow-hidden bg-slate-100">
                <img src={listing.image} alt={listing.name} className="h-full w-full object-cover" />
              </div>

              <div className="p-5">
                <h3 className="text-lg font-semibold text-slate-900">{listing.name}</h3>
                <p className="mt-1 text-sm text-slate-500">{listing.location}</p>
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

                <button
                  type="button"
                  onClick={() => navigate("/user/booking", { state: { selectedPG: listing } })}
                  className="mt-4 w-full rounded-2xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white transition hover:bg-indigo-600"
                >
                  Book This PG
                </button>
              </div>
            </article>
          ))}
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
