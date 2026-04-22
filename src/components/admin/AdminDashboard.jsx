import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { Link, useLocation } from "react-router-dom";
import { bookingsUpdatedEvent, enrichBooking, formatCurrency, formatDate, getBookingStatusMap, getLandlordListings, getLocalBookings, getOverviewMetrics, getReviews, landlordListingsUpdatedEvent } from "./landlordData";
import { fetchPlatformMembers, getAdminListingsCatalog, platformMembersUpdatedEvent } from "./adminPlatformData";

const reviewsUpdatedEvent = "pgfinder:reviews-updated";

const AdminDashboard = () => {
  const location = useLocation();
  const isAdminView = location.pathname.startsWith("/admin");
  const basePath = isAdminView ? "/admin" : "/landlord";
  const [listings, setListings] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [reviews, setReviewsState] = useState([]);
  const [members, setMembers] = useState({ users: [], landlords: [], admins: [] });

  useEffect(() => {
    const syncLocal = async () => {
      setListings(getLandlordListings());
      setReviewsState(getReviews());
      const platformMembers = await fetchPlatformMembers();
      setMembers({
        users: platformMembers.filter((member) => member.role === "user"),
        landlords: platformMembers.filter((member) => member.role === "owner"),
        admins: platformMembers.filter((member) => member.role === "admin"),
      });
    };

    const loadBookings = async () => {
      const listingMap = Object.fromEntries(getLandlordListings().map((item) => [item._id, item]));
      const statusMap = getBookingStatusMap();
      const localBookings = getLocalBookings();
      const merge = (apiBookings = []) => setBookings([...localBookings, ...apiBookings].map((item) => enrichBooking(item, listingMap, statusMap)).sort((a, b) => new Date(b.bookingDate || 0) - new Date(a.bookingDate || 0)));
      try {
        const response = await axios.get("/booking/bookings");
        merge(Array.isArray(response.data?.data) ? response.data.data : []);
      } catch {
        merge();
      }
    };

    syncLocal();
    loadBookings();
    window.addEventListener(bookingsUpdatedEvent, loadBookings);
    window.addEventListener(landlordListingsUpdatedEvent, syncLocal);
    window.addEventListener(reviewsUpdatedEvent, syncLocal);
    window.addEventListener(platformMembersUpdatedEvent, syncLocal);
    window.addEventListener("focus", syncLocal);
    return () => {
      window.removeEventListener(bookingsUpdatedEvent, loadBookings);
      window.removeEventListener(landlordListingsUpdatedEvent, syncLocal);
      window.removeEventListener(reviewsUpdatedEvent, syncLocal);
      window.removeEventListener(platformMembersUpdatedEvent, syncLocal);
      window.removeEventListener("focus", syncLocal);
    };
  }, [location.pathname]);

  const metrics = useMemo(() => getOverviewMetrics(listings, bookings, reviews), [listings, bookings, reviews]);
  const topListings = [...listings].sort((a, b) => (Number(b.rent) || 0) - (Number(a.rent) || 0)).slice(0, 3);
  const recentBookings = bookings.slice(0, 4);
  const latestReviews = reviews.slice(0, 3);

  if (!isAdminView) {
    const cards = [
      { label: "Active listings", value: metrics.activeListings, note: `${metrics.totalListings} total properties in your portfolio` },
      { label: "Occupancy", value: `${metrics.occupancyRate}%`, note: "Based on total rooms versus current availability" },
      { label: "Pending bookings", value: metrics.pendingBookings, note: "Requests that may need a landlord response" },
      { label: "Monthly revenue", value: formatCurrency(metrics.monthlyRevenue), note: "Calculated from approved or confirmed stays" },
    ];

    return (
      <div className="space-y-6">
        <section className="grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
          <div className="rounded-[1.75rem] border border-slate-100 bg-white p-6 shadow-lg shadow-slate-100 lg:p-7">
            <p className="text-sm font-semibold uppercase tracking-[0.3em] text-indigo-600">Overview</p>
            <h2 className="mt-3 text-2xl font-bold text-slate-900">A landlord dashboard built for property operations</h2>
            <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{cards.map((card) => <div key={card.label} className="rounded-3xl bg-slate-50 p-5"><p className="text-xs uppercase tracking-[0.25em] text-slate-400">{card.label}</p><p className="mt-2 text-3xl font-bold text-slate-900">{card.value}</p><p className="mt-2 text-sm leading-6 text-slate-500">{card.note}</p></div>)}</div>
          </div>
          <div className="rounded-[1.75rem] bg-gradient-to-br from-slate-900 via-indigo-950 to-indigo-700 p-6 text-white shadow-xl shadow-slate-200 lg:p-7">
            <p className="text-sm font-semibold uppercase tracking-[0.3em] text-indigo-200">Quick Focus</p>
            <h3 className="mt-3 text-2xl font-bold leading-tight">Respond quickly where today matters most</h3>
            <div className="mt-6 space-y-3 text-sm leading-6 text-slate-100">
              <div className="rounded-2xl border border-white/10 bg-white/10 p-4">{metrics.pendingBookings > 0 ? `${metrics.pendingBookings} booking requests are waiting for review or a final action.` : "No pending booking requests right now."}</div>
              <div className="rounded-2xl border border-white/10 bg-white/10 p-4">Guest rating average is {metrics.reviewAverage} / 5.</div>
              <div className="rounded-2xl border border-white/10 bg-white/10 p-4">{metrics.activeListings} active properties are currently live.</div>
            </div>
          </div>
        </section>

        <section className="grid gap-6 xl:grid-cols-[1fr_1fr]">
          <div className="rounded-[1.75rem] border border-slate-100 bg-white p-6 shadow-lg shadow-slate-100 lg:p-7">
            <div className="flex items-center justify-between gap-4"><div><p className="text-sm font-semibold uppercase tracking-[0.25em] text-indigo-600">Top properties</p><h3 className="mt-2 text-xl font-bold text-slate-900">Highest value listings</h3></div><Link to={`${basePath}/pg`} className="text-sm font-semibold text-indigo-600 hover:text-indigo-700">Manage properties</Link></div>
            <div className="mt-6 space-y-4">{topListings.map((listing) => <div key={listing._id} className="rounded-3xl border border-slate-100 bg-slate-50 p-5"><div className="flex items-start justify-between gap-3"><div><h4 className="text-lg font-semibold text-slate-900">{listing.name}</h4><p className="mt-1 text-sm text-slate-500">{listing.location} • {listing.roomType}</p></div><span className="rounded-full bg-white px-3 py-1 text-sm font-semibold text-slate-700">{listing.status}</span></div><div className="mt-4 grid gap-3 text-sm text-slate-600 sm:grid-cols-3"><p><span className="font-semibold text-slate-900">Rent:</span> {formatCurrency(listing.rent)}</p><p><span className="font-semibold text-slate-900">Rooms open:</span> {listing.availableRooms}</p><p><span className="font-semibold text-slate-900">Rating:</span> {Number(listing.rating || 0).toFixed(1)} / 5</p></div></div>)}</div>
          </div>
          <div className="rounded-[1.75rem] border border-slate-100 bg-white p-6 shadow-lg shadow-slate-100 lg:p-7">
            <div className="flex items-center justify-between gap-4"><div><p className="text-sm font-semibold uppercase tracking-[0.25em] text-indigo-600">Recent bookings</p><h3 className="mt-2 text-xl font-bold text-slate-900">Latest guest requests</h3></div><Link to={`${basePath}/booking`} className="text-sm font-semibold text-indigo-600 hover:text-indigo-700">Open bookings</Link></div>
            <div className="mt-6 space-y-4">{recentBookings.map((booking) => <div key={booking._id} className="rounded-3xl border border-slate-100 bg-slate-50 p-5"><div className="flex items-start justify-between gap-3"><div><h4 className="text-lg font-semibold text-slate-900">{booking.listing.name}</h4><p className="mt-1 text-sm text-slate-500">{booking.userName} • {formatDate(booking.bookingDate)}</p></div><span className="rounded-full bg-white px-3 py-1 text-sm font-semibold text-slate-700">{booking.status}</span></div><div className="mt-4 grid gap-3 text-sm text-slate-600 sm:grid-cols-2"><p><span className="font-semibold text-slate-900">Amount:</span> {formatCurrency(booking.amount)}</p><p><span className="font-semibold text-slate-900">Source:</span> {booking.bookingSource}</p></div></div>)}</div>
          </div>
        </section>
      </div>
    );
  }

  const adminListings = getAdminListingsCatalog();
  const revenue = bookings.filter((booking) => ["Approved", "Confirmed", "Completed"].includes(String(booking.status || ""))).reduce((sum, booking) => sum + Number(booking.amount || 0), 0);
  const blockedAccounts = [...members.users, ...members.landlords].filter((member) => member.status === "Blocked").length;
  const pendingLandlords = members.landlords.filter((member) => member.status === "Pending").length;
  const lowReviews = reviews.filter((review) => Number(review.rating || 0) <= 2).length;
  const reviewListings = adminListings.filter((listing) => listing.moderationStatus !== "Approved").length;
  const cards = [
    { label: "Total Users", value: members.users.length, note: "Registered user accounts" },
    { label: "Total Landlords", value: members.landlords.length, note: `${pendingLandlords} waiting for approval` },
    { label: "Total PG Listings", value: adminListings.length, note: `${reviewListings} listings need review` },
    { label: "Total Bookings", value: bookings.length, note: `${metrics.pendingBookings} pending bookings` },
    { label: "Revenue", value: formatCurrency(revenue || metrics.monthlyRevenue), note: "Confirmed booking value" },
  ];
  const topics = [
    { label: "Manage PG Listings", href: `${basePath}/pg`, stat: `${adminListings.length} PGs`, note: "View all PGs, edit details, and delete fake or spam listings." },
    { label: "Manage Users", href: `${basePath}/users`, stat: `${members.users.length} users`, note: "View all users, block accounts, and check user activity." },
    { label: "Manage Landlords", href: `${basePath}/landlords`, stat: `${members.landlords.length} landlords`, note: "Approve landlord accounts and block risky owners." },
    { label: "Manage Bookings", href: `${basePath}/booking`, stat: `${bookings.length} bookings`, note: "View bookings, cancel suspicious cases, and monitor status." },
    { label: "Reviews and Ratings", href: `${basePath}/reviews`, stat: `${reviews.length} reviews`, note: "View all reviews and delete inappropriate comments." },
    { label: "Reports", href: `${basePath}/reports`, stat: `${bookings.length + reviews.length} records`, note: "Generate platform summary, booking, revenue, moderation, and member reports." },
    { label: "System Control", href: `${basePath}/control`, stat: `${members.admins.length} admins`, note: "Control roles, manage data, and monitor overall system." },
  ];

  return (
    <div className="space-y-6">
      <section className="grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
        <div className="rounded-[1.75rem] border border-slate-100 bg-white p-6 shadow-lg shadow-slate-100 lg:p-7">
          <p className="text-sm font-semibold uppercase tracking-[0.3em] text-sky-600">Admin Dashboard</p>
          <h2 className="mt-3 text-2xl font-bold text-slate-900">Platform control panel built for admin work, not landlord work</h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-5">{cards.map((card) => <div key={card.label} className="rounded-3xl bg-slate-50 p-5"><p className="text-xs uppercase tracking-[0.25em] text-slate-400">{card.label}</p><p className="mt-2 text-3xl font-bold text-slate-900">{card.value}</p><p className="mt-2 text-sm leading-6 text-slate-500">{card.note}</p></div>)}</div>
        </div>
        <div className="rounded-[1.75rem] bg-gradient-to-br from-slate-950 via-sky-950 to-cyan-700 p-6 text-white shadow-xl shadow-slate-200 lg:p-7">
          <p className="text-sm font-semibold uppercase tracking-[0.3em] text-cyan-200">Platform Watch</p>
          <h3 className="mt-3 text-2xl font-bold leading-tight">Signals that need admin intervention</h3>
          <div className="mt-6 space-y-3 text-sm leading-6 text-slate-100">
            <div className="rounded-2xl border border-white/10 bg-white/10 p-4">{metrics.pendingBookings} bookings are still pending action.</div>
            <div className="rounded-2xl border border-white/10 bg-white/10 p-4">{blockedAccounts} accounts are blocked across users and landlords.</div>
            <div className="rounded-2xl border border-white/10 bg-white/10 p-4">{lowReviews} low-rated reviews may need moderation.</div>
            <div className="rounded-2xl border border-white/10 bg-white/10 p-4">{members.admins.length} admin accounts currently have platform control.</div>
          </div>
        </div>
      </section>

      <section className="rounded-[1.75rem] border border-slate-100 bg-white p-6 shadow-lg shadow-slate-100 lg:p-7">
        <p className="text-sm font-semibold uppercase tracking-[0.25em] text-sky-600">Admin Sections</p>
        <h3 className="mt-2 text-xl font-bold text-slate-900">Everything the admin can manage from one place</h3>
        <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">{topics.map((topic) => <Link key={topic.label} to={topic.href} className="rounded-3xl border border-slate-100 bg-slate-50 p-5 transition hover:-translate-y-0.5 hover:shadow-md"><p className="text-xs uppercase tracking-[0.25em] text-slate-400">{topic.stat}</p><p className="mt-3 text-lg font-semibold text-slate-900">{topic.label}</p><p className="mt-2 text-sm leading-6 text-slate-600">{topic.note}</p></Link>)}</div>
      </section>

      <section className="grid gap-6 xl:grid-cols-[1fr_1fr_1fr]">
        <div className="rounded-[1.75rem] border border-slate-100 bg-white p-6 shadow-lg shadow-slate-100 lg:p-7">
          <div className="flex items-center justify-between gap-4"><div><p className="text-sm font-semibold uppercase tracking-[0.25em] text-sky-600">Bookings</p><h3 className="mt-2 text-xl font-bold text-slate-900">Recent booking activity</h3></div><Link to={`${basePath}/booking`} className="text-sm font-semibold text-sky-600 hover:text-sky-700">Open all</Link></div>
          <div className="mt-6 space-y-4">{recentBookings.map((booking) => <div key={booking._id} className="rounded-3xl bg-slate-50 p-5"><p className="text-base font-semibold text-slate-900">{booking.listing.name}</p><p className="mt-1 text-sm text-slate-500">{booking.userName} • {formatDate(booking.bookingDate)}</p><div className="mt-3 flex items-center justify-between text-sm text-slate-600"><span>{booking.status}</span><span>{formatCurrency(booking.amount)}</span></div></div>)}</div>
        </div>
        <div className="rounded-[1.75rem] border border-slate-100 bg-white p-6 shadow-lg shadow-slate-100 lg:p-7">
          <div className="flex items-center justify-between gap-4"><div><p className="text-sm font-semibold uppercase tracking-[0.25em] text-sky-600">Reviews</p><h3 className="mt-2 text-xl font-bold text-slate-900">Latest ratings and comments</h3></div><Link to={`${basePath}/reviews`} className="text-sm font-semibold text-sky-600 hover:text-sky-700">Moderate</Link></div>
          <div className="mt-6 space-y-4">{latestReviews.map((review) => <div key={review.id} className="rounded-3xl bg-slate-50 p-5"><div className="flex items-center justify-between gap-3"><p className="text-base font-semibold text-slate-900">{review.pgName || "PG review"}</p><span className="rounded-full bg-amber-50 px-3 py-1 text-sm font-semibold text-amber-700">{review.rating} / 5</span></div><p className="mt-2 text-sm text-slate-500">{review.userName || "Guest"} • {formatDate(review.createdAt)}</p><p className="mt-3 text-sm leading-6 text-slate-600">{review.comment}</p></div>)}</div>
        </div>
        <div className="rounded-[1.75rem] border border-slate-100 bg-white p-6 shadow-lg shadow-slate-100 lg:p-7">
          <p className="text-sm font-semibold uppercase tracking-[0.25em] text-sky-600">System Control</p>
          <h3 className="mt-2 text-xl font-bold text-slate-900">Roles, data, and overall monitoring</h3>
          <div className="mt-6 space-y-3 text-sm text-slate-600">
            <div className="rounded-2xl bg-slate-50 p-4"><span className="font-semibold text-slate-900">Role control:</span> update user, landlord, and admin roles.</div>
            <div className="rounded-2xl bg-slate-50 p-4"><span className="font-semibold text-slate-900">Data watch:</span> {adminListings.length} listings, {bookings.length} bookings, and {reviews.length} reviews are tracked.</div>
            <div className="rounded-2xl bg-slate-50 p-4"><span className="font-semibold text-slate-900">Landlord approvals:</span> {pendingLandlords} accounts are waiting for approval.</div>
            <div className="rounded-2xl bg-slate-50 p-4"><span className="font-semibold text-slate-900">Account safety:</span> {blockedAccounts} blocked accounts across the platform.</div>
            <div className="rounded-2xl bg-slate-50 p-4"><span className="font-semibold text-slate-900">Reports:</span> export booking, revenue, moderation, and account snapshots for sharing.</div>
          </div>
          <div className="mt-5 flex flex-wrap gap-3">
            <Link to={`${basePath}/reports`} className="inline-flex rounded-full border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50">Open reports</Link>
            <Link to={`${basePath}/control`} className="inline-flex rounded-full bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800">Open system control</Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default AdminDashboard;





