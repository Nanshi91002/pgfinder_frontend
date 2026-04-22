import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { useNavigate, useLocation } from "react-router-dom";
import { toast } from "react-toastify";
import { enrichBooking, formatCurrency, formatDate, getBookingStatusMap, getLandlordListings } from "../components/admin/landlordData";

const paymentOptions = [
  { value: "card", label: "Credit or Debit Card" },
  { value: "upi", label: "UPI" },
  { value: "netbanking", label: "Net Banking" },
  { value: "cod", label: "Cash on Arrival" },
];

const localBookingStorageKey = "pgfinder.bookings";
const localReviewsStorageKey = "pgfinder.reviews";
const userProfileStorageKey = "pgfinder.userProfile";
const localUserDirectoryStorageKey = "pgfinder.userDirectory";
const reviewsUpdatedEvent = "pgfinder:reviews-updated";
const bookingsUpdatedEvent = "pgfinder:bookings-updated";
const razorpayScriptUrl = "https://checkout.razorpay.com/v1/checkout.js";

let razorpayScriptPromise;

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

const toInputDate = (value) => {
  if (!value) {
    return "";
  }

  if (/^\d{4}-\d{2}-\d{2}$/.test(String(value))) {
    return String(value);
  }

  const parsedDate = new Date(value);
  return Number.isNaN(parsedDate.getTime()) ? "" : parsedDate.toISOString().split("T")[0];
};

const getOffsetInputDate = (days = 0) => {
  const nextDate = new Date();
  nextDate.setDate(nextDate.getDate() + days);
  return nextDate.toISOString().split("T")[0];
};
const MyBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [reviewForms, setReviewForms] = useState({});
  const [paymentMethod, setPaymentMethod] = useState("card");
  const [paymentSuccess, setPaymentSuccess] = useState(false);
  const [paymentLoading, setPaymentLoading] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const selectedPG = location.state?.selectedPG;
  const bookingRequestId = location.state?.bookingRequestId;
  const [checkInDate, setCheckInDate] = useState(() => toInputDate(location.state?.checkInDate) || getOffsetInputDate(0));
  const [checkOutDate, setCheckOutDate] = useState(() => toInputDate(location.state?.checkOutDate) || getOffsetInputDate(1));
  const [activeBookingId, setActiveBookingId] = useState(null);

  const selectedListing = useMemo(() => {
    if (!selectedPG) {
      return null;
    }

    const listings = getLandlordListings();
    const listingMap = Object.fromEntries(listings.map((listing) => [listing._id, listing]));
    return enrichBooking({ pg_id: selectedPG, amount: selectedPG.rent }, listingMap, {}).listing;
  }, [selectedPG]);

  const getLocalBookings = () => {
    try {
      const saved = localStorage.getItem(localBookingStorageKey);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  };

  const saveLocalBookings = (bookingsToSave) => {
    try {
      localStorage.setItem(localBookingStorageKey, JSON.stringify(bookingsToSave));
      window.dispatchEvent(new Event(bookingsUpdatedEvent));
    } catch (err) {
      console.warn("Could not save local bookings", err);
    }
  };

  const getLocalReviews = () => {
    try {
      const saved = localStorage.getItem(localReviewsStorageKey);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  };

  const saveLocalReviews = (reviewsToSave) => {
    try {
      localStorage.setItem(localReviewsStorageKey, JSON.stringify(reviewsToSave));
      window.dispatchEvent(new Event(reviewsUpdatedEvent));
    } catch (err) {
      console.warn("Could not save local reviews", err);
    }
  };

  const getStoredUserProfile = () => {
    try {
      const saved = localStorage.getItem(userProfileStorageKey);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  };

  const getStoredBookingGuest = () => {
    const storedUser = getStoredUserProfile();

    return {
      userName: storedUser?.fullName || toDisplayNameFromEmail(storedUser?.email),
      userEmail: storedUser?.email || "N/A",
      phone: storedUser?.phone || "",
    };
  };

  const persistGuestDirectoryEntry = (userId, guest) => {
    if (!userId) {
      return;
    }

    try {
      const saved = localStorage.getItem(localUserDirectoryStorageKey);
      const userDirectory = saved ? JSON.parse(saved) : {};
      const existingEntry = (userDirectory && typeof userDirectory === "object" ? userDirectory[userId] : null) || {};
      localStorage.setItem(
        localUserDirectoryStorageKey,
        JSON.stringify({
          ...(userDirectory && typeof userDirectory === "object" ? userDirectory : {}),
          [userId]: {
            ...existingEntry,
            userName: guest.userName || toDisplayNameFromEmail(guest.userEmail),
            userEmail: guest.userEmail || "N/A",
            phone: guest.phone || existingEntry.phone || "",
          },
        })
      );
    } catch (err) {
      console.warn("Could not save user directory", err);
    }
  };
  const hydrateCurrentUserBookings = (currentUserId) => {
    if (!currentUserId) {
      return;
    }

    const guest = getStoredBookingGuest();
    persistGuestDirectoryEntry(currentUserId, guest);

    const nextLocalBookings = getLocalBookings().map((booking) => {
      if (booking.userId !== currentUserId) {
        return booking;
      }

      return {
        ...booking,
        userName: guest.userName || booking.userName || toDisplayNameFromEmail(guest.userEmail),
        userEmail: guest.userEmail || booking.userEmail || "N/A",
      };
    });

    saveLocalBookings(nextLocalBookings);
  };

  const loadReviews = () => {
    setReviews(getLocalReviews());
  };

  const fetchBookings = async () => {
    try {
      const userId = localStorage.getItem("userId");

      if (!userId) {
        navigate("/login");
        return;
      }

      hydrateCurrentUserBookings(userId);

      const listings = getLandlordListings();
      const listingMap = Object.fromEntries(listings.map((listing) => [listing._id, listing]));
      const statusMap = getBookingStatusMap();

      const res = await axios.get("/booking/bookings");
      const apiBookings = Array.isArray(res.data?.data) ? res.data.data : [];
      const userBookings = apiBookings.filter((booking) => {
        const bookingUserId = booking.user_id?._id || booking.user_id;
        return bookingUserId === userId;
      });

      const localBookings = getLocalBookings().filter((booking) => booking.userId === userId);
      const combinedBookings = [...localBookings, ...userBookings].map((booking) =>
        enrichBooking(booking, listingMap, statusMap)
      );
      setBookings(combinedBookings);
    } catch (err) {
      console.log(err);
      const userId = localStorage.getItem("userId");
      const listings = getLandlordListings();
      const listingMap = Object.fromEntries(listings.map((listing) => [listing._id, listing]));
      const statusMap = getBookingStatusMap();
      const localBookings = getLocalBookings()
        .filter((booking) => booking.userId === userId)
        .map((booking) => enrichBooking(booking, listingMap, statusMap));
      setBookings(localBookings);
    }
  };

  const upsertLocalBooking = (bookingUpdater) => {
    const userId = localStorage.getItem("userId");
    const listings = getLandlordListings();
    const listingMap = Object.fromEntries(listings.map((listing) => [listing._id, listing]));
    const statusMap = getBookingStatusMap();
    const nextLocalBookings = bookingUpdater(getLocalBookings());
    saveLocalBookings(nextLocalBookings);
    const nextBookings = nextLocalBookings
      .filter((booking) => booking.userId === userId)
      .map((booking) => enrichBooking(booking, listingMap, statusMap));
    setBookings(nextBookings);
    return nextLocalBookings;
  };

  const ensureRazorpayScript = () => {
    if (typeof window === "undefined") {
      return Promise.resolve(false);
    }

    if (window.Razorpay) {
      return Promise.resolve(true);
    }

    if (!razorpayScriptPromise) {
      razorpayScriptPromise = new Promise((resolve) => {
        const existingScript = document.querySelector(`script[src="${razorpayScriptUrl}"]`);

        if (existingScript) {
          existingScript.addEventListener("load", () => resolve(Boolean(window.Razorpay)), { once: true });
          existingScript.addEventListener("error", () => resolve(false), { once: true });
          return;
        }

        const script = document.createElement("script");
        script.src = razorpayScriptUrl;
        script.async = true;
        script.onload = () => resolve(true);
        script.onerror = () => resolve(false);
        document.body.appendChild(script);
      });
    }

    return razorpayScriptPromise;
  };

  const completeSuccessfulPayment = (paymentDetails = {}) => {
    if (!selectedListing) {
      return;
    }

    const nextId = activeBookingId || `local-${Date.now()}`;
    const guest = getStoredBookingGuest();

    upsertLocalBooking((currentBookings) => {
      const existingIndex = currentBookings.findIndex((booking) => booking._id === nextId);
      const nextBooking = {
        ...(existingIndex >= 0 ? currentBookings[existingIndex] : {}),
        _id: nextId,
        bookingRequestId: bookingRequestId || nextId,
        pg_id: selectedListing,
        booking_date: existingIndex >= 0 ? currentBookings[existingIndex].booking_date : new Date().toISOString(),
        checkInDate,
        checkOutDate,
        status: "Confirmed",
        userId: localStorage.getItem("userId"),
        userName: guest.userName,
        userEmail: guest.userEmail,
        paymentMethod,
        amount: selectedListing.rent,
        paymentId: paymentDetails.razorpay_payment_id || paymentDetails.paymentId || "",
        orderId: paymentDetails.razorpay_order_id || paymentDetails.orderId || "",
        paymentSignature: paymentDetails.razorpay_signature || paymentDetails.signature || "",
      };

      if (existingIndex >= 0) {
        const nextBookings = [...currentBookings];
        nextBookings[existingIndex] = nextBooking;
        return nextBookings;
      }

      return [nextBooking, ...currentBookings];
    });

    setActiveBookingId(nextId);
    setPaymentSuccess(true);
  };

  const createRazorpayOrder = async () => {
    const normalizedReceipt = String(bookingRequestId || `booking-${Date.now()}`);
    const response = await axios.post("/payment/create-order", {
      amount: Math.round(Number(selectedListing?.rent || 0) * 100),
      currency: "INR",
      receipt: normalizedReceipt,
      notes: {
        bookingRequestId: String(bookingRequestId || ""),
        listingId: String(selectedListing?._id || ""),
        listingName: String(selectedListing?.name || ""),
      },
    });

    const responseData = response.data || {};
    const payload = responseData.data || responseData;
    const order = payload.order || payload;
    const orderId = order.id || order.order_id;
    const keyId =
      responseData.key ||
      responseData.keyId ||
      responseData.key_id ||
      payload.key ||
      payload.keyId ||
      payload.key_id ||
      import.meta.env.VITE_RAZORPAY_KEY_ID;

    if (!orderId || !keyId) {
      throw new Error("Razorpay order details are incomplete.");
    }

    return {
      amount: Number(order.amount || Math.round(Number(selectedListing?.rent || 0) * 100)),
      currency: order.currency || "INR",
      id: orderId,
      keyId,
    };
  };

  const openRazorpayCheckout = async () => {
    if (!selectedListing || paymentLoading) {
      return;
    }

    if (!checkInDate || !checkOutDate) {
      toast.error("Select check-in and check-out dates to continue.");
      return;
    }

    if (checkOutDate < checkInDate) {
      toast.error("Check-out date must be on or after check-in.");
      return;
    }

    if (paymentMethod === "cod") {
      completeSuccessfulPayment({ paymentId: "cash-on-arrival", orderId: "cod" });
      return;
    }

    setPaymentLoading(true);

    try {
      const scriptLoaded = await ensureRazorpayScript();
      if (!scriptLoaded || !window.Razorpay) {
        throw new Error("Could not load Razorpay Checkout.");
      }

      const order = await createRazorpayOrder();
      const guest = getStoredBookingGuest();

      const razorpay = new window.Razorpay({
        key: order.keyId,
        amount: order.amount,
        currency: order.currency,
        name: "PG Finder",
        description: `Booking for ${selectedListing.name}`,
        order_id: order.id,
        handler: (response) => {
          completeSuccessfulPayment(response);
          setPaymentLoading(false);
          toast.success("Payment completed successfully.");
        },
        prefill: {
          name: guest.userName,
          email: guest.userEmail !== "N/A" ? guest.userEmail : "",
          contact: "",
        },
        notes: {
          listingId: selectedListing._id,
          listingName: selectedListing.name,
          bookingRequestId: bookingRequestId || "",
        },
        theme: {
          color: "#4f46e5",
        },
        modal: {
          ondismiss: () => {
            setPaymentLoading(false);
          },
        },
      });

      razorpay.on("payment.failed", (response) => {
        setPaymentLoading(false);
        toast.error(response.error?.description || "Payment failed. Please try again.");
      });

      razorpay.open();
    } catch (error) {
      setPaymentLoading(false);
      toast.error(error.response?.data?.message || error.message || "Could not start Razorpay Checkout.");
    }
  };


  const updateReviewForm = (bookingId, field, value) => {
    setReviewForms((prev) => ({
      ...prev,
      [bookingId]: {
        rating: prev[bookingId]?.rating || "5",
        comment: prev[bookingId]?.comment || "",
        [field]: value,
      },
    }));
  };

  const handleSubmitReview = (booking) => {
    const bookingId = booking._id;
    const existingReview = reviews.find((review) => review.bookingId === bookingId);

    if (existingReview) {
      return;
    }

    const form = reviewForms[bookingId] || { rating: "5", comment: "" };
    const trimmedComment = form.comment.trim();

    if (!trimmedComment) {
      return;
    }

    const bookingUser = booking.user_id && typeof booking.user_id !== "string" ? booking.user_id : null;
    const storedUser = getStoredUserProfile();
    const userId = localStorage.getItem("userId");
    const pg = booking.listing || (booking.pg_id && typeof booking.pg_id !== "string" ? booking.pg_id : null);

    const userName = bookingUser
      ? `${bookingUser.firstName || ""} ${bookingUser.lastName || ""}`.trim() || bookingUser.email || "User"
      : storedUser?.fullName || storedUser?.email || "User";

    const userEmail = bookingUser?.email || storedUser?.email || "N/A";

    const reviewEntry = {
      id: `review-${Date.now()}`,
      bookingId,
      bookingDate: booking.booking_date,
      userId,
      userName,
      userEmail,
      pgName: pg?.name || booking.pgName || "PG booking",
      pgLocation: pg?.location || booking.pgLocation || "N/A",
      rating: Number(form.rating),
      comment: trimmedComment,
      createdAt: new Date().toISOString(),
      status: "New",
      ownerReply: "",
    };

    setReviews((prev) => {
      const next = [reviewEntry, ...prev];
      saveLocalReviews(next);
      return next;
    });

    setReviewForms((prev) => ({
      ...prev,
      [bookingId]: { rating: "5", comment: "" },
    }));
  };

  useEffect(() => {
    const userId = localStorage.getItem("userId");
    if (userId) {
      hydrateCurrentUserBookings(userId);
    }

    fetchBookings();
    loadReviews();

    window.addEventListener("storage", loadReviews);
    window.addEventListener(reviewsUpdatedEvent, loadReviews);
    window.addEventListener("focus", loadReviews);

    return () => {
      window.removeEventListener("storage", loadReviews);
      window.removeEventListener(reviewsUpdatedEvent, loadReviews);
      window.removeEventListener("focus", loadReviews);
    };
  }, []);


  useEffect(() => {
    if (!selectedListing || !bookingRequestId) {
      return;
    }

    const userId = localStorage.getItem("userId");
    if (!userId) {
      return;
    }

    const guest = getStoredBookingGuest();
    const existingBooking = getLocalBookings().find((booking) => booking.bookingRequestId === bookingRequestId);

    if (existingBooking) {
      if (!existingBooking.userName || !existingBooking.userEmail) {
        upsertLocalBooking((currentBookings) =>
          currentBookings.map((booking) =>
            booking._id === existingBooking._id
              ? {
                  ...booking,
                  userName: booking.userName || guest.userName,
                  userEmail: booking.userEmail || guest.userEmail,
                }
              : booking
          )
        );
      }

      setActiveBookingId(existingBooking._id);
      setPaymentSuccess(existingBooking.status === "Confirmed");
      return;
    }

    const createdBooking = {
      _id: `local-${Date.now()}` ,
      bookingRequestId,
      pg_id: selectedListing,
      booking_date: new Date().toISOString(),
      checkInDate,
      checkOutDate,
      status: "Pending",
      userId,
      userName: guest.userName,
      userEmail: guest.userEmail,
      amount: selectedListing.rent,
    };

    upsertLocalBooking((currentBookings) => [createdBooking, ...currentBookings]);
    setActiveBookingId(createdBooking._id);
    setPaymentSuccess(false);
  }, [bookingRequestId, selectedListing]);
  const stats = useMemo(() => {
    const total = bookings.length;
    const confirmed = bookings.filter((booking) => booking.status === "Confirmed").length;
    const latest = bookings[0]?.booking_date
      ? new Date(bookings[0].booking_date).toLocaleDateString()
      : "No recent booking";

    return [
      { label: "Total bookings", value: `${total}` },
      { label: "Confirmed", value: `${confirmed}` },
      { label: "Payment method", value: paymentOptions.find((item) => item.value === paymentMethod)?.label || paymentMethod },
      { label: "Latest activity", value: latest },
    ];
  }, [bookings, paymentMethod]);

  return (
    <div className="relative isolate min-h-screen bg-slate-50 px-4 py-8 text-slate-900 lg:px-8 lg:py-12">
      <div className="absolute inset-x-0 top-0 -z-10 h-[34rem] bg-[radial-gradient(circle_at_top,_rgba(99,102,241,0.18),_transparent_38%),radial-gradient(circle_at_top_right,_rgba(236,72,153,0.14),_transparent_32%),linear-gradient(to_bottom,_#ffffff,_#f8fafc)]" />
      <div className="mx-auto max-w-6xl overflow-hidden rounded-[2rem] bg-white shadow-2xl shadow-slate-200">
        <div className="grid lg:grid-cols-[0.92fr_1.08fr]">
          <aside className="bg-gradient-to-br from-slate-900 via-indigo-950 to-indigo-700 p-8 text-white lg:p-10">
            <p className="text-sm font-semibold uppercase tracking-[0.35em] text-indigo-200">My Bookings</p>
            <h1 className="mt-4 text-3xl font-bold leading-tight">Track confirmed stays and complete your next booking</h1>
            <p className="mt-4 max-w-md text-sm leading-7 text-slate-200">
              This booking screen now follows the same polished login and signup design language while keeping your payment and booking flow unchanged.
            </p>

            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
              {stats.map((stat) => (
                <div key={stat.label} className="rounded-2xl border border-white/10 bg-white/10 p-4 backdrop-blur-sm">
                  <p className="text-xs uppercase tracking-[0.25em] text-indigo-200">{stat.label}</p>
                  <p className="mt-2 text-xl font-semibold text-white">{stat.value}</p>
                </div>
              ))}
            </div>

            <div className="mt-8 rounded-2xl border border-white/10 bg-white/10 p-5">
              <p className="text-sm font-semibold">Quick actions</p>
              <p className="mt-2 text-sm text-slate-200">
                Continue comparing PGs or come back here to review bookings stored from API and local fallback data.
              </p>
              <div className="mt-4 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => navigate("/user/browse")}
                  className="rounded-full bg-white px-5 py-2 text-sm font-semibold text-slate-900 transition hover:bg-slate-100"
                >
                  Browse PGs
                </button>
              </div>
            </div>
          </aside>

          <section className="p-8 lg:p-10">
            <div>
              <h2 className="text-2xl font-bold text-slate-900">Your booking dashboard</h2>
              <p className="mt-2 text-sm text-slate-600">
                Review new bookings, complete payment, and keep track of your current stays in one place.
              </p>
            </div>

            {selectedListing && !paymentSuccess && (
              <div className="mt-8 rounded-[1.75rem] border border-slate-100 bg-white p-6 shadow-lg shadow-slate-100">
                <div className="flex flex-col gap-6 lg:flex-row">
                  <div className="lg:w-1/2">
                    <div className="aspect-[4/3] overflow-hidden rounded-3xl bg-slate-100">
                      <img
                        src={selectedListing.image || "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2"}
                        alt={selectedListing.name}
                        className="h-full w-full object-cover"
                      />
                    </div>
                  </div>

                  <div className="lg:w-1/2">
                    <p className="text-xs font-semibold uppercase tracking-[0.25em] text-indigo-600">New booking</p>
                    <h3 className="mt-3 text-2xl font-bold text-slate-900">{selectedListing.name}</h3>
                    <p className="mt-2 text-sm leading-6 text-slate-600">{selectedListing.address || "Address not specified"}</p>

                    <div className="mt-5 grid grid-cols-2 gap-3 rounded-2xl bg-slate-50 p-4 text-sm text-slate-600">
                      <p><span className="block text-xs uppercase tracking-[0.2em] text-slate-400">Location</span><span className="mt-1 block font-semibold text-slate-900">{selectedListing.location || "N/A"}</span></p>
                      <p><span className="block text-xs uppercase tracking-[0.2em] text-slate-400">Facilities</span><span className="mt-1 block font-semibold text-slate-900">{selectedListing.facilities || "N/A"}</span></p>
                      <p><span className="block text-xs uppercase tracking-[0.2em] text-slate-400">Monthly rent</span><span className="mt-1 block font-semibold text-indigo-700">{formatCurrency(selectedListing.rent)}</span></p>
                    </div>

                    <div className="mt-5 grid grid-cols-2 gap-3 rounded-2xl border border-slate-200 bg-white p-4 text-sm text-slate-600">
                      <label className="block">
                        <span className="block text-xs uppercase tracking-[0.2em] text-slate-400">Check in</span>
                        <input
                          type="date"
                          value={checkInDate}
                          min={getOffsetInputDate(0)}
                          onChange={(event) => {
                            const nextValue = event.target.value;
                            setCheckInDate(nextValue);
                            if (checkOutDate && checkOutDate < nextValue) {
                              setCheckOutDate(nextValue);
                            }
                          }}
                          className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
                        />
                      </label>

                      <label className="block">
                        <span className="block text-xs uppercase tracking-[0.2em] text-slate-400">Check out</span>
                        <input
                          type="date"
                          value={checkOutDate}
                          min={checkInDate || getOffsetInputDate(0)}
                          onChange={(event) => setCheckOutDate(event.target.value)}
                          className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
                        />
                      </label>
                    </div>

                    <label className="mt-5 block">
                      <span className="mb-2 block text-sm font-medium text-slate-700">Choose payment method</span>
                      <select
                        value={paymentMethod}
                        onChange={(e) => setPaymentMethod(e.target.value)}
                        className="w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
                      >
                        {paymentOptions.map((option) => (
                          <option key={option.value} value={option.value}>{option.label}</option>
                        ))}
                      </select>
                    </label>

                    <div className="mt-5 flex flex-wrap gap-3">
                      <button
                        type="button"
                        onClick={openRazorpayCheckout}
                        disabled={paymentLoading}
                        className="rounded-2xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-600 disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        {paymentLoading
                          ? "Opening Razorpay..."
                          : paymentMethod === "cod"
                            ? "Confirm Booking"
                            : `Pay ${formatCurrency(selectedListing.rent)}`}
                      </button>
                      <button type="button" onClick={() => navigate("/user/browse")} className="rounded-2xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50">
                        Cancel
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {paymentSuccess && selectedListing && (
              <div className="mt-8 rounded-[1.75rem] border border-emerald-200 bg-emerald-50 p-6">
                <p className="text-xs font-semibold uppercase tracking-[0.25em] text-emerald-700">Payment successful</p>
                <h3 className="mt-2 text-2xl font-bold text-emerald-900">Your booking for {selectedListing.name} is confirmed</h3>
                <p className="mt-2 text-sm text-emerald-800">
                  Payment method: {paymentOptions.find((item) => item.value === paymentMethod)?.label}
                </p>
                <p className="mt-1 text-sm text-emerald-800">
                  Stay: {formatDate(checkInDate)} to {formatDate(checkOutDate)}
                </p>
                <button type="button" onClick={() => navigate("/user/browse")} className="mt-5 rounded-2xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-600">
                  Continue Browsing
                </button>
              </div>
            )}

            {bookings.length > 0 ? (
              <div className="mt-8 grid gap-6 md:grid-cols-2">
                {bookings.map((booking) => {
                  const pg = booking.listing || (booking.pg_id && typeof booking.pg_id !== "string" ? booking.pg_id : null);
                  const submittedReview = reviews.find((review) => review.bookingId === booking._id);
                  const reviewForm = reviewForms[booking._id] || { rating: "5", comment: "" };
                  const bookingCheckIn = booking.checkInDate || booking.checkIn || booking.check_in;
                  const bookingCheckOut = booking.checkOutDate || booking.checkOut || booking.check_out;

                  return (
                    <article key={booking._id} className="overflow-hidden rounded-[1.75rem] border border-slate-100 bg-white shadow-lg shadow-slate-100 transition hover:-translate-y-1 hover:shadow-2xl hover:shadow-slate-200">
                      <div className="aspect-[4/3] w-full overflow-hidden bg-slate-100">
                        <img src={pg?.image || "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2"} alt={pg?.name || "PG Image"} className="h-full w-full object-cover" />
                      </div>

                      <div className="p-5">
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <h3 className="text-xl font-semibold text-slate-900">{pg?.name || `PG ID: ${booking.pg_id}`}</h3>
                            <p className="mt-1 text-sm text-slate-500">Booked on {formatDate(booking.bookingDate || booking.booking_date)}</p>
                          </div>
                          <span className="rounded-full bg-emerald-50 px-3 py-1 text-sm font-semibold text-emerald-700">{booking.status}</span>
                        </div>

                        <div className="mt-5 grid grid-cols-2 gap-3 rounded-2xl bg-slate-50 p-4 text-sm text-slate-600">
                          <p><span className="block text-xs uppercase tracking-[0.2em] text-slate-400">Location</span><span className="mt-1 block font-semibold text-slate-900">{pg?.location || "Unknown"}</span></p>
                          <p><span className="block text-xs uppercase tracking-[0.2em] text-slate-400">Room type</span><span className="mt-1 block font-semibold text-slate-900">{pg?.roomType || "N/A"}</span></p>
                          <p><span className="block text-xs uppercase tracking-[0.2em] text-slate-400">Occupancy</span><span className="mt-1 block font-semibold text-slate-900">{pg?.occupancy || "N/A"}</span></p>
                          <p><span className="block text-xs uppercase tracking-[0.2em] text-slate-400">Available rooms</span><span className="mt-1 block font-semibold text-slate-900">{pg?.availableRooms ?? "N/A"}</span></p>
                          <p><span className="block text-xs uppercase tracking-[0.2em] text-slate-400">Check in</span><span className="mt-1 block font-semibold text-slate-900">{formatDate(bookingCheckIn)}</span></p>
                          <p><span className="block text-xs uppercase tracking-[0.2em] text-slate-400">Check out</span><span className="mt-1 block font-semibold text-slate-900">{formatDate(bookingCheckOut)}</span></p>
                        </div>

                        <p className="mt-4 text-sm leading-6 text-slate-600">{pg?.address || "Address not available"}</p>
                        <p className="mt-2 text-sm text-slate-600">Facilities: {pg?.facilities || "N/A"}</p>
                        <p className="mt-2 text-sm text-slate-600">Rating: {Number(pg?.rating || 0) > 0 ? `${Number(pg.rating).toFixed(1)} / 5` : "N/A"}</p>
                        <p className="mt-4 text-lg font-bold text-indigo-700">{pg?.rent ? formatCurrency(pg.rent) : "INR -"}</p>

                        <div className="mt-5 rounded-3xl border border-slate-100 bg-slate-50 p-4">
                          <div className="flex items-center justify-between gap-3">
                            <div>
                              <p className="text-xs font-semibold uppercase tracking-[0.25em] text-indigo-600">Review</p>
                              <h4 className="mt-2 text-lg font-semibold text-slate-900">Share your stay experience</h4>
                            </div>
                            {submittedReview ? <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">Submitted</span> : null}
                          </div>

                          {submittedReview ? (
                            <div className="mt-4 rounded-2xl bg-white p-4 text-sm text-slate-600">
                              <p className="font-semibold text-slate-900">{submittedReview.rating} / 5</p>
                              <p className="mt-2 leading-6">{submittedReview.comment}</p>
                              <p className="mt-3 text-xs text-slate-400">Sent on {formatDate(submittedReview.createdAt)}</p>
                              {String(submittedReview.ownerReply || "").trim() ? (
                                <div className="mt-4 rounded-2xl bg-indigo-50 p-4 text-sm text-slate-700">
                                  <p className="font-semibold text-slate-900">Landlord response</p>
                                  <p className="mt-2 leading-6">{submittedReview.ownerReply}</p>
                                </div>
                              ) : (
                                <div className="mt-4 rounded-2xl border border-dashed border-slate-200 bg-slate-50 p-4 text-sm text-slate-500">
                                  The landlord has not responded yet.
                                </div>
                              )}
                            </div>
                          ) : (
                            <div className="mt-4 space-y-3">
                              <label className="block">
                                <span className="mb-2 block text-sm font-medium text-slate-700">Rating</span>
                                <select value={reviewForm.rating} onChange={(event) => updateReviewForm(booking._id, "rating", event.target.value)} className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100">
                                  <option value="5">5 - Excellent</option>
                                  <option value="4">4 - Very good</option>
                                  <option value="3">3 - Good</option>
                                  <option value="2">2 - Fair</option>
                                  <option value="1">1 - Poor</option>
                                </select>
                              </label>

                              <label className="block">
                                <span className="mb-2 block text-sm font-medium text-slate-700">Comment</span>
                                <textarea value={reviewForm.comment} onChange={(event) => updateReviewForm(booking._id, "comment", event.target.value)} rows={4} placeholder="Write what you liked, room quality, location, food, or maintenance experience" className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100" />
                              </label>

                              <button type="button" onClick={() => handleSubmitReview(booking)} disabled={!reviewForm.comment.trim()} className="rounded-2xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-600 disabled:cursor-not-allowed disabled:opacity-60">
                                Submit Review
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            ) : null}

            {bookings.length === 0 && !selectedListing && !paymentSuccess && (
              <div className="mt-10 rounded-[1.75rem] border border-dashed border-slate-200 bg-slate-50 p-10 text-center">
                <h3 className="text-xl font-semibold text-slate-900">No bookings yet</h3>
                <p className="mt-2 text-sm text-slate-500">Start exploring PGs and book your perfect stay from the browse page.</p>
                <button type="button" onClick={() => navigate("/user/browse")} className="mt-6 rounded-2xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-600">
                  Browse PGs
                </button>
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
};

export default MyBookings;








