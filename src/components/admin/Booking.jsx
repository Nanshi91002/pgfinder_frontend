import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";

const localUserDirectoryStorageKey = "pgfinder.userDirectory";
import {
  bookingsUpdatedEvent,
  enrichBooking,
  formatCurrency,
  formatDate,
  getBookingStatusMap,
  getLandlordListings,
  getLocalBookings,
  saveBookingStatusMap,
  saveLocalBookings,
} from "./landlordData";

const statusOptions = ["Pending", "Approved", "Rejected", "Checked In", "Completed"];

const toDisplayNameFromEmail = (email) => {
  const normalized = String(email || "").trim();
  if (!normalized || normalized === "N/A") {
    return "User";
  }

  const localPart = normalized.split("@")[0] || normalized;
  return localPart
    .split(/[._-]+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ") || "User";
};

const getStatusTone = (status) => {
  const normalized = status?.toLowerCase();

  if (normalized === "approved" || normalized === "completed" || normalized === "confirmed") {
    return "border border-emerald-200 bg-emerald-50 text-emerald-700";
  }

  if (normalized === "rejected") {
    return "border border-red-200 bg-red-50 text-red-700";
  }

  if (normalized === "checked in") {
    return "border border-sky-200 bg-sky-50 text-sky-700";
  }

  return "border border-amber-200 bg-amber-50 text-amber-700";
};

const Booking = () => {
  const [bookings, setBookings] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const hydrateLocalGuestDetails = async (localBookings) => {
    const readLocalUserDirectory = () => {
      try {
        const saved = window.localStorage.getItem(localUserDirectoryStorageKey);
        const parsed = saved ? JSON.parse(saved) : {};
        return parsed && typeof parsed === "object" ? parsed : {};
      } catch {
        return {};
      }
    };

    const localUserDirectory = readLocalUserDirectory();
    const missingGuestUserIds = Array.from(
      new Set(
        localBookings
          .filter((booking) => {
            const missingEmail = !booking.userEmail || booking.userEmail === "N/A";
            const missingName = !booking.userName || booking.userName === "Guest user";
            return booking.userId && (missingEmail || missingName);
          })
          .map((booking) => booking.userId)
          .filter(Boolean)
      )
    );

    if (!missingGuestUserIds.length) {
      return localBookings;
    }

    const resolveUser = async (userId) => {
      const localUser = localUserDirectory[userId];
      if (localUser?.userName || localUser?.userEmail) {
        return {
          userName: localUser.userName || toDisplayNameFromEmail(localUser.userEmail),
          userEmail: localUser.userEmail || "N/A",
        };
      }

      try {
        const response = await axios.get(`/user/user/${userId}`);
        const user = response.data?.data || response.data?.user || response.data;
        const userName =
          `${user?.firstName || ""} ${user?.lastName || ""}`.trim() ||
          user?.name ||
          user?.email ||
          "";
        const userEmail = user?.email || "N/A";

        if (userName || userEmail !== "N/A") {
          return {
            userName: userName || toDisplayNameFromEmail(userEmail),
            userEmail,
          };
        }
      } catch {
        // Fall through to the collection lookup.
      }

      try {
        const response = await axios.get("/user/user/");
        const users = Array.isArray(response.data?.data)
          ? response.data.data
          : Array.isArray(response.data)
            ? response.data
            : [];
        const user = users.find((item) => item?._id === userId || item?.id === userId);
        const userName =
          `${user?.firstName || ""} ${user?.lastName || ""}`.trim() ||
          user?.name ||
          user?.email ||
          "";
        const userEmail = user?.email || "N/A";

        if (userName || userEmail !== "N/A") {
          return {
            userName: userName || toDisplayNameFromEmail(userEmail),
            userEmail,
          };
        }
      } catch {
        // Ignore and use the final fallback below.
      }

      return {
        userName: toDisplayNameFromEmail(""),
        userEmail: "N/A",
      };
    };

    const resolvedGuests = await Promise.all(
      missingGuestUserIds.map(async (userId) => {
        const guest = await resolveUser(userId);
        return [userId, guest];
      })
    );

    const guestMap = Object.fromEntries(resolvedGuests.filter(Boolean));
    let hasUpdates = false;
    const nextLocalBookings = localBookings.map((booking) => {
      const guest = guestMap[booking.userId];

      if (!guest) {
        return booking;
      }

      const nextBooking = {
        ...booking,
        userName: booking.userName && booking.userName !== "Guest user" ? booking.userName : guest.userName,
        userEmail: booking.userEmail && booking.userEmail !== "N/A" ? booking.userEmail : guest.userEmail,
      };

      if (nextBooking.userName !== booking.userName || nextBooking.userEmail !== booking.userEmail) {
        hasUpdates = true;
      }

      return nextBooking;
    });

    if (hasUpdates) {
      saveLocalBookings(nextLocalBookings);
    }

    return nextLocalBookings;
  };

  useEffect(() => {
    const loadBookings = async () => {
      const listings = getLandlordListings();
      const listingMap = Object.fromEntries(listings.map((item) => [item._id, item]));
      const statusMap = getBookingStatusMap();
      const localBookings = await hydrateLocalGuestDetails(getLocalBookings());

      const setMerged = (apiBookings = []) => {
        const merged = [...localBookings, ...apiBookings]
          .map((item) => enrichBooking(item, listingMap, statusMap))
          .sort((a, b) => new Date(b.bookingDate || 0) - new Date(a.bookingDate || 0));
        setBookings(merged);
      };

      try {
        const response = await axios.get("/booking/bookings");
        const apiBookings = Array.isArray(response.data?.data) ? response.data.data : [];
        setMerged(apiBookings);
      } catch {
        setMerged();
      }
    };

    loadBookings();
    window.addEventListener(bookingsUpdatedEvent, loadBookings);
    window.addEventListener("storage", loadBookings);
    window.addEventListener("focus", loadBookings);

    return () => {
      window.removeEventListener(bookingsUpdatedEvent, loadBookings);
      window.removeEventListener("storage", loadBookings);
      window.removeEventListener("focus", loadBookings);
    };
  }, []);

  const updateBookingStatus = (bookingId, nextStatus) => {
    const currentStatusMap = getBookingStatusMap();
    saveBookingStatusMap({
      ...currentStatusMap,
      [bookingId]: nextStatus,
    });

    const nextLocalBookings = getLocalBookings().map((booking) =>
      booking._id === bookingId ? { ...booking, status: nextStatus } : booking
    );
    saveLocalBookings(nextLocalBookings);

    setBookings((prev) => prev.map((booking) => (booking._id === bookingId ? { ...booking, status: nextStatus } : booking)));
  };

  const filteredBookings = useMemo(() => {
    return bookings.filter((booking) => {
      const haystack = `${booking.userName} ${booking.userEmail} ${booking.listing.name} ${booking.listing.location}`.toLowerCase();
      const matchesSearch = !search || haystack.includes(search.toLowerCase());
      const matchesStatus = !statusFilter || booking.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [bookings, search, statusFilter]);

  const stats = useMemo(() => {
    const approved = bookings.filter((booking) => booking.status === "Approved" || booking.status === "Confirmed").length;
    const pending = bookings.filter((booking) => booking.status === "Pending").length;
    const revenue = bookings
      .filter((booking) => booking.status !== "Rejected")
      .reduce((sum, booking) => sum + Number(booking.amount || 0), 0);

    return [
      { label: "Total bookings", value: bookings.length },
      { label: "Pending", value: pending },
      { label: "Approved", value: approved },
      { label: "Revenue tracked", value: formatCurrency(revenue) },
    ];
  }, [bookings]);

  return (
    <div className="space-y-6">
      <section className="grid gap-6 xl:grid-cols-[1.05fr_0.95fr]">
        <div className="rounded-[1.75rem] border border-slate-100 bg-white p-6 shadow-lg shadow-slate-100 lg:p-7">
          <p className="text-sm font-semibold uppercase tracking-[0.3em] text-indigo-600">Bookings</p>
          <h2 className="mt-3 text-2xl font-bold text-slate-900">Review requests, update statuses, and track revenue</h2>
          <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-600">
            The landlord booking panel combines local bookings from the app flow and backend records when available, so you can manage requests from one screen.
          </p>

          <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {stats.map((stat) => (
              <div key={stat.label} className="rounded-3xl bg-slate-50 p-5">
                <p className="text-xs uppercase tracking-[0.25em] text-slate-400">{stat.label}</p>
                <p className="mt-2 text-3xl font-bold text-slate-900">{stat.value}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-[1.75rem] bg-gradient-to-br from-slate-900 via-indigo-950 to-indigo-700 p-6 text-white shadow-xl shadow-slate-200 lg:p-7">
          <p className="text-sm font-semibold uppercase tracking-[0.3em] text-indigo-200">Operations</p>
          <h3 className="mt-3 text-2xl font-bold leading-tight">Take the next action without leaving the page</h3>
          <div className="mt-6 space-y-3 text-sm leading-6 text-slate-100">
            <div className="rounded-2xl border border-white/10 bg-white/10 p-4">Approve and reject requests directly from each booking card.</div>
            <div className="rounded-2xl border border-white/10 bg-white/10 p-4">Move guests from pending to checked in and completed as the stay progresses.</div>
            <div className="rounded-2xl border border-white/10 bg-white/10 p-4">Search by guest, email, property, or location when booking volume grows.</div>
          </div>
        </div>
      </section>

      <section className="rounded-[1.75rem] border border-slate-100 bg-white p-6 shadow-lg shadow-slate-100 lg:p-7">
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          <input
            className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
            placeholder="Search by guest, email, property, or city"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <select
            className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="">All statuses</option>
            {statusOptions.map((status) => (
              <option key={status} value={status}>{status}</option>
            ))}
          </select>
          <div className="rounded-2xl bg-slate-50 px-4 py-3 text-sm text-slate-600">
            Showing <span className="font-semibold text-slate-900">{filteredBookings.length}</span> of {bookings.length} bookings
          </div>
        </div>
      </section>

      {filteredBookings.length > 0 ? (
        <section className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {filteredBookings.map((booking) => (
            <article
              key={booking._id}
              className="rounded-[1.75rem] border border-slate-100 bg-white p-6 shadow-lg shadow-slate-100 transition hover:-translate-y-1 hover:shadow-2xl hover:shadow-slate-200"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold uppercase tracking-[0.25em] text-indigo-600">Booking</p>
                  <h3 className="mt-3 text-xl font-semibold text-slate-900">{booking.listing.name}</h3>
                  <p className="mt-2 text-sm text-slate-500">{booking.userName}</p>
                </div>
                <span className={`rounded-full px-3 py-1 text-sm font-semibold ${getStatusTone(booking.status)}`}>
                  {booking.status}
                </span>
              </div>

              <div className="mt-5 grid gap-3 rounded-[1.5rem] border border-slate-100 bg-gradient-to-br from-slate-50 to-white p-4 text-sm text-slate-600">
                <p><span className="font-semibold text-slate-900">Email:</span> {booking.userEmail}</p>
                <p><span className="font-semibold text-slate-900">Location:</span> {booking.listing.location}</p>
                <p><span className="font-semibold text-slate-900">Booking date:</span> {formatDate(booking.bookingDate)}</p>
                <p><span className="font-semibold text-slate-900">Payment:</span> {booking.paymentMethod}</p>
                <p><span className="font-semibold text-slate-900">Amount:</span> {formatCurrency(booking.amount)}</p>
                <p><span className="font-semibold text-slate-900">Source:</span> {booking.bookingSource}</p>
              </div>

              <div className="mt-5 flex flex-wrap gap-2">
                {statusOptions.map((status) => (
                  <button
                    key={`${booking._id}-${status}`}
                    type="button"
                    onClick={() => updateBookingStatus(booking._id, status)}
                    className={`rounded-2xl px-3 py-2 text-xs font-semibold transition ${
                      booking.status === status
                        ? "bg-slate-900 text-white"
                        : "border border-slate-200 text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    {status}
                  </button>
                ))}
              </div>
            </article>
          ))}
        </section>
      ) : (
        <div className="rounded-[1.75rem] border border-dashed border-slate-200 bg-slate-50 p-10 text-center">
          <h3 className="text-xl font-semibold text-slate-900">No bookings found</h3>
          <p className="mt-2 text-sm text-slate-500">Booking records will appear here after guests confirm a stay from the user booking flow.</p>
        </div>
      )}
    </div>
  );
};

export default Booking;

