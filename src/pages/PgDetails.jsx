import React, { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import {
  formatCurrency,
  formatDate,
  getFacilityList,
  getLandlordListings,
  getListingContactNumber,
  getListingDescription,
  getListingImage,
  getListingReviewSummary,
  getListingReviews,
  landlordListingsUpdatedEvent,
  normalizeListing,
} from "../components/admin/landlordData";
import {
  getListingGallery,
  getListingRules,
  readSelectedUserPg,
  saveSelectedUserPg,
} from "../components/user/userPgDetailsData";
import { getSavedPgs, savedPgsUpdatedEvent, toggleSavedPg } from "../components/user/userAccountData";

const PgDetails = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { pgId } = useParams();
  const [reviewRefreshKey, setReviewRefreshKey] = useState(0);
  const [selectedImage, setSelectedImage] = useState("");
  const [savedPgIds, setSavedPgIds] = useState(() => getSavedPgs().map((item) => String(item._id)));

  const resolveListing = () => {
    const routeListing = location.state?.selectedPG ? normalizeListing(location.state.selectedPG) : null;
    if (routeListing && String(routeListing._id) === String(pgId)) {
      return routeListing;
    }

    const savedListing = readSelectedUserPg();
    if (savedListing && String(savedListing._id) === String(pgId)) {
      return normalizeListing(savedListing);
    }

    const matchedListing = getLandlordListings().find((item) => String(item._id) === String(pgId));
    return matchedListing ? normalizeListing(matchedListing) : null;
  };

  const [listing, setListing] = useState(() => resolveListing());

  useEffect(() => {
    if (location.state?.selectedPG) {
      saveSelectedUserPg(normalizeListing(location.state.selectedPG));
    }

    const syncListing = () => {
      setListing(resolveListing());
    };

    const handleStorage = (event) => {
      if (event.key === "pgfinder.landlord.listings") {
        syncListing();
      }

      if (event.key === "pgfinder.reviews") {
        setReviewRefreshKey((value) => value + 1);
      }

      if (event.key === "pgfinder.user.savedPgs") {
        setSavedPgIds(getSavedPgs().map((item) => String(item._id)));
      }
    };

    const handleReviewsUpdated = () => {
      setReviewRefreshKey((value) => value + 1);
    };

    const handleSavedPgsUpdated = () => {
      setSavedPgIds(getSavedPgs().map((item) => String(item._id)));
    };

    window.addEventListener(landlordListingsUpdatedEvent, syncListing);
    window.addEventListener("storage", handleStorage);
    window.addEventListener("focus", syncListing);
    window.addEventListener("pgfinder:reviews-updated", handleReviewsUpdated);
    window.addEventListener(savedPgsUpdatedEvent, handleSavedPgsUpdated);

    return () => {
      window.removeEventListener(landlordListingsUpdatedEvent, syncListing);
      window.removeEventListener("storage", handleStorage);
      window.removeEventListener("focus", syncListing);
      window.removeEventListener("pgfinder:reviews-updated", handleReviewsUpdated);
      window.removeEventListener(savedPgsUpdatedEvent, handleSavedPgsUpdated);
    };
  }, [location.state, pgId]);

  const gallery = useMemo(() => {
    if (!listing) {
      return [];
    }

    const images = getListingGallery(listing);
    return images.length ? images : [getListingImage(listing)];
  }, [listing]);

  useEffect(() => {
    if (gallery.length > 0 && !gallery.includes(selectedImage)) {
      setSelectedImage(gallery[0]);
    }
  }, [gallery, selectedImage]);

  const rules = useMemo(() => getListingRules(listing || {}), [listing]);
  const facilities = useMemo(() => getFacilityList(listing || {}), [listing]);
  const reviewSummary = useMemo(() => {
    if (!listing) {
      return { averageRating: 0, reviewCount: 0 };
    }

    return getListingReviewSummary(listing);
  }, [listing, reviewRefreshKey]);
  const reviews = useMemo(() => {
    if (!listing) {
      return [];
    }

    return getListingReviews(listing);
  }, [listing, reviewRefreshKey]);
  const mapQuery = useMemo(() => {
    if (!listing) {
      return "";
    }

    return [listing.name, listing.address, listing.location].filter(Boolean).join(", ");
  }, [listing]);
  const googleMapsEmbedUrl = useMemo(() => {
    if (!mapQuery) {
      return "";
    }

    return `https://maps.google.com/maps?q=${encodeURIComponent(mapQuery)}&t=&z=15&ie=UTF8&iwloc=&output=embed`;
  }, [mapQuery]);
  const googleMapsLink = useMemo(() => {
    if (!mapQuery) {
      return "https://www.google.com/maps";
    }

    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mapQuery)}`;
  }, [mapQuery]);

  const isSaved = listing ? savedPgIds.includes(String(listing._id)) : false;

  const handleToggleSavedPg = () => {
    if (!listing) {
      return;
    }

    const nextSaved = toggleSavedPg(listing);
    setSavedPgIds(nextSaved.map((item) => String(item._id)));
  };

  if (!listing) {
    return (
      <div className="bg-slate-50 px-4 py-8 lg:px-8 lg:py-10">
        <div className="mx-auto max-w-4xl rounded-[1.75rem] border border-dashed border-slate-200 bg-white p-10 text-center shadow-lg shadow-slate-100">
          <h1 className="text-2xl font-bold text-slate-900">PG details not found</h1>
          <p className="mt-3 text-sm text-slate-600">
            The selected PG could not be loaded right now. Try opening it again from Browse or PG Name.
          </p>
          <button
            type="button"
            onClick={() => navigate("/user/browse")}
            className="mt-6 rounded-2xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-600"
          >
            Back to Browse
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="relative isolate bg-slate-50 px-4 py-8 text-slate-900 lg:px-8 lg:py-10">
      <div className="absolute inset-x-0 top-0 -z-10 h-[26rem] bg-[radial-gradient(circle_at_top,_rgba(99,102,241,0.18),_transparent_38%),radial-gradient(circle_at_top_right,_rgba(236,72,153,0.14),_transparent_32%),linear-gradient(to_bottom,_#ffffff,_#f8fafc)]" />

      <div className="mx-auto max-w-6xl space-y-6">
        <section className="overflow-hidden rounded-[2rem] bg-white shadow-2xl shadow-slate-200">
          <div className="grid gap-0 lg:grid-cols-[1.15fr_0.85fr]">
            <div className="p-5 sm:p-6 lg:p-8">
              <div className="aspect-[4/3] overflow-hidden rounded-[1.75rem] bg-slate-100">
                <img
                  src={selectedImage || getListingImage(listing)}
                  alt={listing.name}
                  className="h-full w-full object-cover"
                />
              </div>

              {gallery.length > 1 ? (
                <div className="mt-4 grid grid-cols-4 gap-3">
                  {gallery.map((image) => (
                    <button
                      key={image}
                      type="button"
                      onClick={() => setSelectedImage(image)}
                      className={`overflow-hidden rounded-2xl border ${selectedImage === image ? "border-indigo-500" : "border-slate-200"}`}
                    >
                      <img src={image} alt={`${listing.name} view`} className="h-20 w-full object-cover" />
                    </button>
                  ))}
                </div>
              ) : null}
            </div>

            <div className="bg-gradient-to-br from-slate-900 via-indigo-950 to-indigo-700 p-6 text-white sm:p-8">
              <p className="text-xs font-semibold uppercase tracking-[0.35em] text-indigo-200">PG Details</p>
              <h1 className="mt-4 text-3xl font-bold leading-tight">{listing.name}</h1>
              <p className="mt-3 text-sm leading-6 text-slate-200">{listing.location}</p>
              <p className="mt-4 rounded-2xl border border-white/10 bg-white/10 p-4 text-sm leading-6 text-slate-100">
                {getListingDescription(listing)}
              </p>

              <div className="mt-6 grid grid-cols-2 gap-3 text-sm">
                <div className="rounded-2xl border border-white/10 bg-white/10 p-4">
                  <p className="text-[11px] uppercase tracking-[0.2em] text-indigo-200">Monthly rent</p>
                  <p className="mt-2 text-lg font-semibold">{formatCurrency(listing.rent)}</p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-white/10 p-4">
                  <p className="text-[11px] uppercase tracking-[0.2em] text-indigo-200">Rating</p>
                  <p className="mt-2 text-lg font-semibold">{Number(reviewSummary.averageRating || 0).toFixed(1)} / 5</p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-white/10 p-4">
                  <p className="text-[11px] uppercase tracking-[0.2em] text-indigo-200">Room type</p>
                  <p className="mt-2 text-lg font-semibold">{listing.roomType || "N/A"}</p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-white/10 p-4">
                  <p className="text-[11px] uppercase tracking-[0.2em] text-indigo-200">Available rooms</p>
                  <p className="mt-2 text-lg font-semibold">{listing.availableRooms ?? "N/A"}</p>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => navigate("/user/booking", { state: { selectedPG: listing, bookingRequestId: Date.now() } })}
                  className="rounded-2xl bg-white px-5 py-3 text-sm font-semibold text-slate-900 transition hover:bg-slate-100"
                >
                  Book Now
                </button>
                <button
                  type="button"
                  onClick={handleToggleSavedPg}
                  className="rounded-2xl border border-white/20 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
                >
                  {isSaved ? "Saved" : "Save PG"}
                </button>
                <a
                  href={googleMapsLink}
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-2xl border border-white/20 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
                >
                  Get Directions
                </a>
                <button
                  type="button"
                  onClick={() => navigate(-1)}
                  className="rounded-2xl border border-white/20 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
                >
                  Back
                </button>
              </div>
            </div>
          </div>
        </section>

        <section className="grid gap-6 lg:grid-cols-[1.05fr_0.95fr]">
          <div className="space-y-6">
            <article className="rounded-[1.75rem] bg-white p-6 shadow-lg shadow-slate-100">
              <h2 className="text-xl font-bold text-slate-900">Full address</h2>
              <p className="mt-3 text-sm leading-7 text-slate-600">{listing.address || "Address not available"}</p>
            </article>

            <article className="rounded-[1.75rem] bg-white p-6 shadow-lg shadow-slate-100">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl font-bold text-slate-900">Google Map</h2>
                  <p className="mt-2 text-sm text-slate-600">See the PG location on the map and open it directly in Google Maps.</p>
                </div>
                <a
                  href={googleMapsLink}
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-2xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700"
                >
                  Open in Google Maps
                </a>
              </div>

              <div className="mt-5 overflow-hidden rounded-[1.5rem] border border-slate-200 bg-slate-100">
                <iframe
                  title={`${listing.name} Google Map`}
                  src={googleMapsEmbedUrl}
                  className="h-[320px] w-full border-0"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  allowFullScreen
                />
              </div>
            </article>

            <article className="rounded-[1.75rem] bg-white p-6 shadow-lg shadow-slate-100">
              <h2 className="text-xl font-bold text-slate-900">Complete description</h2>
              <p className="mt-3 text-sm leading-7 text-slate-600">{getListingDescription(listing)}</p>
            </article>

            <article className="rounded-[1.75rem] bg-white p-6 shadow-lg shadow-slate-100">
              <h2 className="text-xl font-bold text-slate-900">Facilities</h2>
              <div className="mt-4 flex flex-wrap gap-3">
                {(facilities.length ? facilities : ["No facilities listed"]).map((facility) => (
                  <span
                    key={`${listing._id}-${facility}`}
                    className="rounded-full bg-slate-100 px-4 py-2 text-sm font-medium text-slate-700"
                  >
                    {facility}
                  </span>
                ))}
              </div>
            </article>

            <article className="rounded-[1.75rem] bg-white p-6 shadow-lg shadow-slate-100">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl font-bold text-slate-900">Reviews and ratings</h2>
                  <p className="mt-2 text-sm text-slate-600">
                    {reviews.length > 0 ? `${reviews.length} guest review${reviews.length === 1 ? "" : "s"}` : "No guest reviews yet"}
                  </p>
                </div>
                <span className="rounded-full bg-amber-50 px-4 py-2 text-sm font-semibold text-amber-700">
                  {Number(reviewSummary.averageRating || 0).toFixed(1)} / 5
                </span>
              </div>

              {reviews.length > 0 ? (
                <div className="mt-5 space-y-4">
                  {reviews.map((review) => (
                    <div key={review.id} className="rounded-3xl border border-slate-100 bg-slate-50 p-4 text-sm text-slate-600">
                      <div className="flex items-center justify-between gap-3">
                        <p className="font-semibold text-slate-900">{review.userName || "Guest user"}</p>
                        <span className="rounded-full bg-white px-3 py-1 font-semibold text-amber-700">{review.rating} / 5</span>
                      </div>
                      <p className="mt-2 leading-6">{review.comment}</p>
                      <p className="mt-3 text-xs text-slate-400">{formatDate(review.createdAt)}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="mt-5 rounded-3xl border border-dashed border-slate-200 bg-slate-50 p-5 text-sm text-slate-500">
                  Ratings will appear here after users submit reviews from their bookings.
                </div>
              )}
            </article>
          </div>

          <div className="space-y-6">
            <article className="rounded-[1.75rem] bg-white p-6 shadow-lg shadow-slate-100">
              <h2 className="text-xl font-bold text-slate-900">Stay details</h2>
              <div className="mt-4 grid gap-4 sm:grid-cols-2 text-sm text-slate-600">
                <p>
                  <span className="block text-xs uppercase tracking-[0.2em] text-slate-400">Room type</span>
                  <span className="mt-1 block font-semibold text-slate-900">{listing.roomType || "N/A"}</span>
                </p>
                <p>
                  <span className="block text-xs uppercase tracking-[0.2em] text-slate-400">Occupancy</span>
                  <span className="mt-1 block font-semibold text-slate-900">{listing.occupancy || "N/A"}</span>
                </p>
                <p>
                  <span className="block text-xs uppercase tracking-[0.2em] text-slate-400">Available rooms</span>
                  <span className="mt-1 block font-semibold text-slate-900">{listing.availableRooms ?? "N/A"}</span>
                </p>
                <p>
                  <span className="block text-xs uppercase tracking-[0.2em] text-slate-400">Suitable for</span>
                  <span className="mt-1 block font-semibold text-slate-900">{listing.genderPreference || "Any"}</span>
                </p>
              </div>
            </article>

            <article className="rounded-[1.75rem] bg-white p-6 shadow-lg shadow-slate-100">
              <h2 className="text-xl font-bold text-slate-900">Landlord contact</h2>
              <div className="mt-4 space-y-3 text-sm text-slate-600">
                <p><span className="font-semibold text-slate-900">Owner:</span> {listing.ownerName || "Landlord"}</p>
                <p><span className="font-semibold text-slate-900">Phone:</span> {getListingContactNumber(listing) || "Not available"}</p>
              </div>
            </article>

            <article className="rounded-[1.75rem] bg-white p-6 shadow-lg shadow-slate-100">
              <h2 className="text-xl font-bold text-slate-900">Rules</h2>
              <div className="mt-4 space-y-3 text-sm text-slate-600">
                {rules.map((rule) => (
                  <p key={rule} className="rounded-2xl bg-slate-50 px-4 py-3 leading-6">{rule}</p>
                ))}
              </div>
            </article>

            <article className="rounded-[1.75rem] bg-white p-6 shadow-lg shadow-slate-100">
              <h2 className="text-xl font-bold text-slate-900">Ready to book?</h2>
              <p className="mt-3 text-sm leading-6 text-slate-600">
                Continue to the booking page with this PG already selected for the user flow.
              </p>
              <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
                <button
                  type="button"
                  onClick={() => navigate("/user/booking", { state: { selectedPG: listing, bookingRequestId: Date.now() } })}
                  className="rounded-2xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-600"
                >
                  Book Now
                </button>
                <button
                  type="button"
                  onClick={handleToggleSavedPg}
                  className={`rounded-2xl px-5 py-3 text-sm font-semibold transition ${isSaved ? "bg-rose-50 text-rose-700 hover:bg-rose-100" : "border border-slate-200 text-slate-700 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"}`}
                >
                  {isSaved ? "Saved" : "Save PG"}
                </button>
                <a
                  href={googleMapsLink}
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-2xl border border-slate-200 px-5 py-3 text-center text-sm font-semibold text-slate-700 transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700"
                >
                  Get Directions
                </a>
              </div>
            </article>
          </div>
        </section>
      </div>
    </div>
  );
};

export default PgDetails;
