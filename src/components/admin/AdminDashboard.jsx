import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { Link, useLocation } from "react-router-dom";
import {
  enrichBooking,
  formatCurrency,
  formatDate,
  getBookingStatusMap,
  getLandlordListings,
  getOverviewMetrics,
  getReviews,
} from "./landlordData";

const AdminDashboard = () => {
  const location = useLocation();
  const [listings, setListings] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [reviews, setReviewsState] = useState([]);

  useEffect(() => {
    const localListings = getLandlordListings();
    const listingMap = Object.fromEntries(localListings.map((item) => [item._id, item]));
    const statusMap = getBookingStatusMap();

    setListings(localListings);
    setReviewsState(getReviews());

    const localBookings = [];
    const storedLocalBookings = JSON.parse(localStorage.getItem("pgfinder.bookings") || "[]");
    if (Array.isArray(storedLocalBookings)) {
      localBookings.push(...storedLocalBookings);
    }

    const setMergedBookings = (apiBookings = []) => {
      const merged = [...localBookings, ...apiBookings].map((item) => enrichBooking(item, listingMap, statusMap));
      setBookings(merged.sort((a, b) => new Date(b.bookingDate || 0) - new Date(a.bookingDate || 0)));
    };

    axios
      .get("/booking/bookings")
      .then((response) => {
        const apiBookings = Array.isArray(response.data?.data) ? response.data.data : [];
        setMergedBookings(apiBookings);
      })
      .catch(() => {
        setMergedBookings();
      });
  }, [location.pathname]);

  const metrics = useMemo(() => getOverviewMetrics(listings, bookings, reviews), [bookings, listings, reviews]);

  const cards = [
    { label: "Active listings", value: metrics.activeListings, note: `${metrics.totalListings} total properties in your portfolio` },
    { label: "Occupancy", value: `${metrics.occupancyRate}%`, note: "Based on total rooms versus current availability" },
    { label: "Pending bookings", value: metrics.pendingBookings, note: "Requests that may need a landlord response" },
    { label: "Monthly revenue", value: formatCurrency(metrics.monthlyRevenue), note: "Calculated from approved or confirmed stays" },
  ];

  const topListings = [...listings]
    .sort((a, b) => (Number(b.rent) || 0) - (Number(a.rent) || 0))
    .slice(0, 3);
  const recentBookings = bookings.slice(0, 4);
  const latestReviews = reviews.slice(0, 3);
  const basePath = location.pathname.startsWith("/admin") ? "/admin" : "/landlord";

  return (
    <div className="space-y-6">
      <section className="grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
        <div className="rounded-[1.75rem] border border-slate-100 bg-white p-6 shadow-lg shadow-slate-100 lg:p-7">
          <p className="text-sm font-semibold uppercase tracking-[0.3em] text-indigo-600">Overview</p>
          <h2 className="mt-3 text-2xl font-bold text-slate-900">A landlord dashboard that is actually usable day to day</h2>
          <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-600">
            Keep an eye on occupancy, booking demand, revenue signals, and guest sentiment from a single place instead of jumping between listing, booking, and review screens.
          </p>

          <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {cards.map((card) => (
              <div key={card.label} className="rounded-3xl bg-slate-50 p-5">
                <p className="text-xs uppercase tracking-[0.25em] text-slate-400">{card.label}</p>
                <p className="mt-2 text-3xl font-bold text-slate-900">{card.value}</p>
                <p className="mt-2 text-sm leading-6 text-slate-500">{card.note}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-[1.75rem] bg-gradient-to-br from-slate-900 via-indigo-950 to-indigo-700 p-6 text-white shadow-xl shadow-slate-200 lg:p-7">
          <p className="text-sm font-semibold uppercase tracking-[0.3em] text-indigo-200">Quick Focus</p>
          <h3 className="mt-3 text-2xl font-bold leading-tight">Respond quickly where today matters most</h3>
          <div className="mt-6 space-y-3 text-sm leading-6 text-slate-100">
            <div className="rounded-2xl border border-white/10 bg-white/10 p-4">
              {metrics.pendingBookings > 0
                ? `${metrics.pendingBookings} booking requests are waiting for review or a final action.`
                : "No pending booking requests right now, so you can focus on occupancy and listing quality."}
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/10 p-4">
              Guest rating average is {metrics.reviewAverage} / 5. Use the review panel to hide spam or reply to issues quickly.
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/10 p-4">
              {metrics.activeListings} active properties are currently live and visible inside your landlord portfolio.
            </div>
          </div>
        </div>
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.05fr_0.95fr]">
        <div className="rounded-[1.75rem] border border-slate-100 bg-white p-6 shadow-lg shadow-slate-100 lg:p-7">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.25em] text-indigo-600">Top properties</p>
              <h3 className="mt-2 text-xl font-bold text-slate-900">Listings bringing the strongest monthly value</h3>
            </div>
            <Link to={`${basePath}/pg`} className="text-sm font-semibold text-indigo-600 hover:text-indigo-700">
              Manage properties
            </Link>
          </div>

          <div className="mt-6 space-y-4">
            {topListings.map((listing) => (
              <div key={listing._id} className="rounded-3xl border border-slate-100 bg-slate-50 p-5">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <h4 className="text-lg font-semibold text-slate-900">{listing.name}</h4>
                    <p className="mt-1 text-sm text-slate-500">{listing.location} • {listing.roomType}</p>
                  </div>
                  <span className="rounded-full bg-white px-3 py-1 text-sm font-semibold text-slate-700">{listing.status}</span>
                </div>
                <div className="mt-4 grid gap-3 sm:grid-cols-3 text-sm text-slate-600">
                  <p><span className="font-semibold text-slate-900">Rent:</span> {formatCurrency(listing.rent)}</p>
                  <p><span className="font-semibold text-slate-900">Rooms open:</span> {listing.availableRooms}</p>
                  <p><span className="font-semibold text-slate-900">Rating:</span> {Number(listing.rating || 0).toFixed(1)} / 5</p>
                </div>
              </div>
            ))}
            {topListings.length === 0 ? <p className="text-sm text-slate-500">No listings available yet.</p> : null}
          </div>
        </div>

        <div className="rounded-[1.75rem] border border-slate-100 bg-white p-6 shadow-lg shadow-slate-100 lg:p-7">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.25em] text-indigo-600">Recent bookings</p>
              <h3 className="mt-2 text-xl font-bold text-slate-900">Keep approvals and follow-ups moving</h3>
            </div>
            <Link to={`${basePath}/booking`} className="text-sm font-semibold text-indigo-600 hover:text-indigo-700">
              Open bookings
            </Link>
          </div>

          <div className="mt-6 space-y-4">
            {recentBookings.map((booking) => (
              <div key={booking._id} className="rounded-3xl border border-slate-100 bg-slate-50 p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h4 className="text-lg font-semibold text-slate-900">{booking.listing.name}</h4>
                    <p className="mt-1 text-sm text-slate-500">{booking.userName} • {formatDate(booking.bookingDate)}</p>
                  </div>
                  <span className="rounded-full bg-white px-3 py-1 text-sm font-semibold text-slate-700">{booking.status}</span>
                </div>
                <div className="mt-4 grid gap-3 sm:grid-cols-2 text-sm text-slate-600">
                  <p><span className="font-semibold text-slate-900">Amount:</span> {formatCurrency(booking.amount)}</p>
                  <p><span className="font-semibold text-slate-900">Source:</span> {booking.bookingSource}</p>
                </div>
              </div>
            ))}
            {recentBookings.length === 0 ? <p className="text-sm text-slate-500">Bookings will appear here as soon as guests place requests.</p> : null}
          </div>
        </div>
      </section>

      <section className="grid gap-6 xl:grid-cols-[1fr_1fr]">
        <div className="rounded-[1.75rem] border border-slate-100 bg-white p-6 shadow-lg shadow-slate-100 lg:p-7">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.25em] text-indigo-600">Guest sentiment</p>
              <h3 className="mt-2 text-xl font-bold text-slate-900">Latest reviews from recent stays</h3>
            </div>
            <Link to={`${basePath}/reviews`} className="text-sm font-semibold text-indigo-600 hover:text-indigo-700">
              Review moderation
            </Link>
          </div>

          <div className="mt-6 space-y-4">
            {latestReviews.map((review) => (
              <div key={review.id} className="rounded-3xl border border-slate-100 bg-slate-50 p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h4 className="text-lg font-semibold text-slate-900">{review.pgName || "PG booking"}</h4>
                    <p className="mt-1 text-sm text-slate-500">{review.userName || "Guest"} • {formatDate(review.createdAt)}</p>
                  </div>
                  <span className="rounded-full bg-amber-50 px-3 py-1 text-sm font-semibold text-amber-700">{review.rating} / 5</span>
                </div>
                <p className="mt-4 text-sm leading-6 text-slate-600">{review.comment}</p>
              </div>
            ))}
            {latestReviews.length === 0 ? <p className="text-sm text-slate-500">Reviews submitted from the booking page will show up here.</p> : null}
          </div>
        </div>

        <div className="rounded-[1.75rem] border border-slate-100 bg-white p-6 shadow-lg shadow-slate-100 lg:p-7">
          <p className="text-sm font-semibold uppercase tracking-[0.25em] text-indigo-600">Action plan</p>
          <h3 className="mt-2 text-xl font-bold text-slate-900">What this landlord dashboard covers</h3>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <div className="rounded-3xl bg-slate-50 p-5">
              <p className="text-base font-semibold text-slate-900">Property management</p>
              <p className="mt-2 text-sm leading-6 text-slate-600">Create, edit, feature, and remove PG listings with room inventory and facility details.</p>
            </div>
            <div className="rounded-3xl bg-slate-50 p-5">
              <p className="text-base font-semibold text-slate-900">Booking operations</p>
              <p className="mt-2 text-sm leading-6 text-slate-600">Approve, reject, check in, or close bookings while filtering by guest or status.</p>
            </div>
            <div className="rounded-3xl bg-slate-50 p-5">
              <p className="text-base font-semibold text-slate-900">Review moderation</p>
              <p className="mt-2 text-sm leading-6 text-slate-600">Hide spam, resolve issues, and save owner replies for follow-up history.</p>
            </div>
            <div className="rounded-3xl bg-slate-50 p-5">
              <p className="text-base font-semibold text-slate-900">Performance overview</p>
              <p className="mt-2 text-sm leading-6 text-slate-600">Track occupancy, active listings, revenue signals, and rating averages in one place.</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default AdminDashboard;


