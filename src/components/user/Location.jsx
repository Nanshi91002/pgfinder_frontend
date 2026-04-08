import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  getLandlordListings,
  getListingReviewSummary,
  landlordListingsUpdatedEvent,
} from "../admin/landlordData";
import { saveSelectedUserPg } from "./userPgDetailsData";

const getActiveListings = () =>
  getLandlordListings().filter((listing) => String(listing.status || "Active").toLowerCase() === "active");

const Location = () => {
  const navigate = useNavigate();
  const [city, setCity] = useState("");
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

  const cities = useMemo(() => Array.from(new Set(listings.map((listing) => listing.location).filter(Boolean))), [listings]);

  const filteredListings = useMemo(() => {
    if (!city) {
      return listings;
    }

    return listings.filter((listing) => listing.location === city);
  }, [city, listings]);

  return (
    <div className="bg-slate-50 px-4 py-8 lg:px-8">
      <div className="mx-auto max-w-6xl space-y-6">
        <section className="rounded-[1.75rem] bg-white p-6 shadow-lg shadow-slate-100">
          <p className="text-sm font-semibold uppercase tracking-[0.3em] text-indigo-600">Locations</p>
          <h2 className="mt-3 text-2xl font-bold text-slate-900">See active PGs by city</h2>
          <p className="mt-2 text-sm text-slate-600">
            Choose a city and open the full PG details page before continuing to booking.
          </p>

          <select
            value={city}
            onChange={(event) => setCity(event.target.value)}
            className="mt-5 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
          >
            <option value="">All Locations</option>
            {cities.map((item) => (
              <option key={item} value={item}>{item}</option>
            ))}
          </select>
        </section>

        <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filteredListings.map((listing) => {
            const reviewSummary = getListingReviewSummary(listing);

            return (
              <article
                key={listing._id}
                className="rounded-[1.5rem] border border-slate-100 bg-white p-5 text-left shadow-md shadow-slate-100 transition hover:-translate-y-1 hover:shadow-xl hover:shadow-slate-200"
              >
                <p className="text-xs font-semibold uppercase tracking-[0.25em] text-indigo-600">{listing.location}</p>
                <div className="mt-3 flex items-start justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => openDetails(listing)}
                    className="text-left text-xl font-bold text-slate-900 transition hover:text-indigo-700"
                  >
                    {listing.name}
                  </button>
                  <span className="rounded-full bg-amber-50 px-3 py-1 text-sm font-semibold text-amber-700">
                    {Number(reviewSummary.averageRating || 0).toFixed(1)} / 5
                  </span>
                </div>
                <p className="mt-2 text-sm leading-6 text-slate-600">{listing.address}</p>
                <p className="mt-4 text-sm text-slate-600">Available rooms: <span className="font-semibold text-slate-900">{listing.availableRooms}</span></p>
                <p className="mt-1 text-sm text-slate-600">Monthly rent: <span className="font-semibold text-indigo-700">INR {Number(listing.rent || 0).toLocaleString("en-IN")}</span></p>

                <div className="mt-5 grid grid-cols-2 gap-3">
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
                    Book Now
                  </button>
                </div>
              </article>
            );
          })}
        </section>

        {filteredListings.length === 0 ? (
          <div className="rounded-[1.75rem] border border-dashed border-slate-200 bg-white p-10 text-center">
            <h3 className="text-xl font-semibold text-slate-900">No PGs available for this location</h3>
            <p className="mt-2 text-sm text-slate-500">Choose another city or add an active property from the landlord dashboard.</p>
          </div>
        ) : null}
      </div>
    </div>
  );
};

export default Location;

