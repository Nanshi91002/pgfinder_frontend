import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import {
  enrichBooking,
  formatCurrency,
  formatDate,
  getBookingStatusMap,
  getLandlordListings,
  getLocalBookings,
} from "../components/admin/landlordData";
import {
  ensureStoredUserProfile,
  findUserDirectoryEntry,
  getSavedPgs,
  getUserPhoneValue,
  removeSavedPg,
  saveStoredUserProfile,
  saveUserDirectoryEntry,
  savedPgsUpdatedEvent,
  toDisplayNameFromEmail,
} from "../components/user/userAccountData";
import { saveSelectedUserPg } from "../components/user/userPgDetailsData";

const inputClassName =
  "w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100";

const getUserPayload = (response) => response?.data?.data || response?.data?.user || response?.data || {};

const getMeaningfulValue = (...values) =>
  values
    .map((value) => String(value || "").trim())
    .find((value) => value && value.toLowerCase() !== "n/a") || "";

const getUserCity = (user = {}) =>
  getMeaningfulValue(
    user.city,
    user.location,
    user.address?.city,
    user.profile?.city,
    user.userProfile?.city,
    user.currentAddress?.city,
    user.addressInfo?.city
  );

const fetchUserDetails = async (userId, email) => {
  if (!userId && !email) {
    return {};
  }

  if (userId) {
    try {
      const response = await axios.get(`/user/user/${userId}`);
      return getUserPayload(response);
    } catch {
      // Fall back to the collection lookup below.
    }
  }

  try {
    const response = await axios.get("/user/user/");
    const users = Array.isArray(response.data?.data)
      ? response.data.data
      : Array.isArray(response.data)
        ? response.data
        : [];

    return users.find((item) => item?._id === userId || item?.id === userId || item?.email === email) || {};
  } catch {
    return {};
  }
};

const getResolvedProfile = () => {
  const currentUserId = localStorage.getItem("userId");
  const storedProfile = ensureStoredUserProfile();
  const directoryEntry = findUserDirectoryEntry({
    userId: currentUserId,
    email: storedProfile.email,
  }).value || {};

  return saveStoredUserProfile({
    fullName: storedProfile.fullName || directoryEntry.userName || toDisplayNameFromEmail(storedProfile.email || directoryEntry.userEmail),
    email: storedProfile.email || directoryEntry.userEmail || "",
    phone: getUserPhoneValue(storedProfile.phone, directoryEntry.phone),
    city: getMeaningfulValue(storedProfile.city, directoryEntry.city),
    role: storedProfile.role || directoryEntry.role || "user",
    joinedAt: storedProfile.joinedAt || directoryEntry.joinedAt,
    photo: storedProfile.photo || "",
  });
};

const UserProfile = () => {
  const navigate = useNavigate();
  const [profile, setProfile] = useState(() => getResolvedProfile());
  const [form, setForm] = useState(() => {
    const resolvedProfile = getResolvedProfile();
    return {
      fullName: resolvedProfile.fullName || "",
      phone: resolvedProfile.phone || "",
      email: resolvedProfile.email || "",
    };
  });
  const [saveMessage, setSaveMessage] = useState("");
  const [passwordMessage, setPasswordMessage] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [savedPgs, setSavedPgs] = useState(() => getSavedPgs());
  const [bookings, setBookings] = useState([]);

  const syncProfile = () => {
    const nextProfile = getResolvedProfile();
    setProfile(nextProfile);
    setForm({
      fullName: nextProfile.fullName || "",
      phone: nextProfile.phone || "",
      email: nextProfile.email || "",
    });
  };

  useEffect(() => {
    syncProfile();
    setSavedPgs(getSavedPgs());

    const hydrateProfileFromApi = async () => {
      const currentUserId = localStorage.getItem("userId");
      const storedProfile = getResolvedProfile();
      const directoryEntry = findUserDirectoryEntry({
        userId: currentUserId,
        email: storedProfile.email,
      }).value || {};
      const apiUser = await fetchUserDetails(currentUserId, storedProfile.email);

      if (!apiUser || Object.keys(apiUser).length === 0) {
        const fallbackProfile = saveStoredUserProfile({
          email: storedProfile.email || directoryEntry.userEmail || "",
          phone: getUserPhoneValue(storedProfile.phone, directoryEntry.phone),
        });
        setProfile(fallbackProfile);
        setForm({
          fullName: fallbackProfile.fullName || "",
          phone: fallbackProfile.phone || "",
          email: fallbackProfile.email || "",
        });
        return;
      }

      const nextProfile = saveStoredUserProfile({
        fullName:
          `${apiUser.firstName || ""} ${apiUser.lastName || ""}`.trim() ||
          apiUser.name ||
          apiUser.fullName ||
          storedProfile.fullName ||
          directoryEntry.userName ||
          toDisplayNameFromEmail(storedProfile.email || apiUser.email || directoryEntry.userEmail),
        email: storedProfile.email || directoryEntry.userEmail || apiUser.email || "",
        phone: getUserPhoneValue(
          apiUser.phone,
          apiUser.mobile,
          apiUser.contact,
          apiUser.contactNumber,
          apiUser.phoneNumber,
          apiUser.mobileNumber,
          storedProfile.phone,
          directoryEntry.phone
        ),
        city: getMeaningfulValue(getUserCity(apiUser), storedProfile.city, directoryEntry.city),
        role: apiUser.role || storedProfile.role || directoryEntry.role || "user",
        joinedAt: apiUser.createdAt || apiUser.joinedAt || storedProfile.joinedAt || directoryEntry.joinedAt,
        photo: storedProfile.photo || "",
      });

      saveUserDirectoryEntry({
        userId: currentUserId,
        email: nextProfile.email,
        fullName: nextProfile.fullName,
        phone: nextProfile.phone,
        city: nextProfile.city,
        role: nextProfile.role,
        joinedAt: nextProfile.joinedAt,
        lastActiveAt: new Date().toISOString(),
        status: nextProfile.role === "owner" ? "Approved" : "Active",
      });

      setProfile(nextProfile);
      setForm({
        fullName: nextProfile.fullName || "",
        phone: nextProfile.phone || "",
        email: nextProfile.email || "",
      });
    };

    const handleStorage = (event) => {
      if (event.key === "pgfinder.userProfile") {
        syncProfile();
      }

      if (event.key === "pgfinder.user.savedPgs") {
        setSavedPgs(getSavedPgs());
      }
    };

    const handleSavedPgsUpdated = () => {
      setSavedPgs(getSavedPgs());
    };

    window.addEventListener("storage", handleStorage);
    window.addEventListener("focus", syncProfile);
    window.addEventListener(savedPgsUpdatedEvent, handleSavedPgsUpdated);

    hydrateProfileFromApi();

    return () => {
      window.removeEventListener("storage", handleStorage);
      window.removeEventListener("focus", syncProfile);
      window.removeEventListener(savedPgsUpdatedEvent, handleSavedPgsUpdated);
    };
  }, []);

  useEffect(() => {
    const fetchBookings = async () => {
      const userId = localStorage.getItem("userId");
      const listings = getLandlordListings();
      const listingMap = Object.fromEntries(listings.map((listing) => [listing._id, listing]));
      const statusMap = getBookingStatusMap();
      const localBookings = getLocalBookings()
        .filter((booking) => String(booking.userId || "") === String(userId || ""))
        .map((booking) => enrichBooking(booking, listingMap, statusMap));

      try {
        const res = await axios.get("/booking/bookings");
        const apiBookings = Array.isArray(res.data?.data) ? res.data.data : [];
        const userBookings = apiBookings
          .filter((booking) => String(booking.user_id?._id || booking.user_id || "") === String(userId || ""))
          .map((booking) => enrichBooking(booking, listingMap, statusMap));

        const unique = new Map();
        [...localBookings, ...userBookings].forEach((booking) => {
          unique.set(String(booking._id), booking);
        });
        setBookings(Array.from(unique.values()).sort((left, right) => new Date(right.bookingDate || 0) - new Date(left.bookingDate || 0)));
      } catch {
        setBookings(localBookings.sort((left, right) => new Date(right.bookingDate || 0) - new Date(left.bookingDate || 0)));
      }
    };

    fetchBookings();
  }, []);

  const bookingSummary = useMemo(() => ({
    total: bookings.length,
    confirmed: bookings.filter((booking) => booking.status === "Confirmed" || booking.status === "Approved").length,
    pending: bookings.filter((booking) => booking.status === "Pending").length,
    spent: bookings
      .filter((booking) => booking.status === "Confirmed" || booking.status === "Approved")
      .reduce((sum, booking) => sum + Number(booking.amount || 0), 0),
  }), [bookings]);

  const handleProfileSave = (event) => {
    event.preventDefault();
    const nextProfile = saveStoredUserProfile({
      fullName: form.fullName.trim(),
      phone: form.phone.trim(),
      city: form.city.trim(),
      role: profile.role || "user",
      email: form.email.trim(),
      joinedAt: profile.joinedAt,
      photo: profile.photo || "",
    });

    saveUserDirectoryEntry({
      userId: localStorage.getItem("userId"),
      email: nextProfile.email,
      fullName: nextProfile.fullName,
      phone: nextProfile.phone,
      city: nextProfile.city,
      role: nextProfile.role,
      joinedAt: nextProfile.joinedAt,
      lastActiveAt: new Date().toISOString(),
      status: nextProfile.role === "owner" ? "Approved" : "Active",
    });

    setProfile(nextProfile);
    setForm({
      fullName: nextProfile.fullName || "",
      phone: nextProfile.phone || "",
      email: nextProfile.email || "",
    });
    setSaveMessage("Profile updated successfully.");
    setTimeout(() => setSaveMessage(""), 2500);
  };

  const handleRemovePhoto = () => {
    const nextProfile = saveStoredUserProfile({ photo: "" });
    setProfile(nextProfile);
    setSaveMessage("Profile photo removed successfully.");
    setTimeout(() => setSaveMessage(""), 2500);
  };

  const handlePhotoUpload = (event) => {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const nextProfile = saveStoredUserProfile({ photo: String(reader.result || "") });
      setProfile(nextProfile);
      setSaveMessage("Profile photo updated successfully.");
      setTimeout(() => setSaveMessage(""), 2500);
    };
    reader.readAsDataURL(file);
  };

  const handlePasswordReset = async () => {
    if (!profile.email) {
      setPasswordError("No email is saved for this account.");
      setPasswordMessage("");
      return;
    }

    setPasswordLoading(true);
    setPasswordError("");
    setPasswordMessage("");

    try {
      const response = await axios.post("/user/forgot-password", { email: profile.email });
      setPasswordMessage(response.data?.message || "Password reset instructions sent to your email.");
    } catch (error) {
      setPasswordError(error.response?.data?.message || "Could not send password reset instructions.");
    } finally {
      setPasswordLoading(false);
    }
  };

  const openSavedPg = (listing) => {
    saveSelectedUserPg(listing);
    navigate(`/user/pg/${encodeURIComponent(String(listing._id))}`, { state: { selectedPG: listing } });
  };

  const initials = (profile.fullName || "User")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("") || "U";

  return (
    <div className="relative isolate bg-slate-50 px-4 py-8 text-slate-900 lg:px-8 lg:py-10">
      <div className="absolute inset-x-0 top-0 -z-10 h-[24rem] bg-[radial-gradient(circle_at_top,_rgba(99,102,241,0.18),_transparent_38%),radial-gradient(circle_at_top_right,_rgba(236,72,153,0.14),_transparent_32%),linear-gradient(to_bottom,_#ffffff,_#f8fafc)]" />

      <div className="mx-auto max-w-6xl space-y-6">
        <section className="overflow-hidden rounded-[2rem] bg-white shadow-2xl shadow-slate-200">
          <div className="grid gap-0 lg:grid-cols-[0.92fr_1.08fr]">
            <div className="bg-gradient-to-br from-slate-900 via-indigo-950 to-indigo-700 p-8 text-white lg:p-10">
              <p className="text-sm font-semibold uppercase tracking-[0.35em] text-indigo-200">Profile</p>
              <h1 className="mt-4 text-3xl font-bold leading-tight">Manage your account from the user dashboard</h1>
              <p className="mt-4 max-w-md text-sm leading-7 text-slate-200">
                Review your account details, update profile information, manage saved PGs, and keep your booking activity visible in one place.
              </p>

              <div className="mt-8 flex items-center gap-4 rounded-[1.75rem] border border-white/10 bg-white/10 p-5">
                {profile.photo ? (
                  <img src={profile.photo} alt={profile.fullName || "User profile"} className="h-20 w-20 rounded-3xl object-cover" />
                ) : (
                  <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-white/15 text-2xl font-bold text-white">{initials}</div>
                )}
                <div>
                  <h2 className="text-2xl font-bold">{profile.fullName || "User"}</h2>
                  <p className="mt-1 text-sm text-slate-200">{profile.email || "No email saved"}</p>
                  <p className="mt-2 text-sm text-slate-200">Role: {profile.role || "user"}</p>
                </div>
              </div>

              <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
                <div className="rounded-2xl border border-white/10 bg-white/10 p-4">
                  <p className="text-xs uppercase tracking-[0.2em] text-indigo-200">Joined</p>
                  <p className="mt-2 text-lg font-semibold text-white">{formatDate(profile.joinedAt)}</p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-white/10 p-4">
                  <p className="text-xs uppercase tracking-[0.2em] text-indigo-200">Saved PGs</p>
                  <p className="mt-2 text-lg font-semibold text-white">{savedPgs.length}</p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-white/10 p-4">
                  <p className="text-xs uppercase tracking-[0.2em] text-indigo-200">Bookings</p>
                  <p className="mt-2 text-lg font-semibold text-white">{bookingSummary.total}</p>
                </div>
              </div>
            </div>

            <div className="p-8 lg:p-10">
              <div>
                <h2 className="text-2xl font-bold text-slate-900">Basic info</h2>
                <p className="mt-2 text-sm text-slate-600">Your basic and account information is shown here for the user dashboard.</p>
              </div>

              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                <div className="rounded-3xl bg-slate-50 p-5">
                  <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Name</p>
                  <p className="mt-2 text-lg font-semibold text-slate-900">{profile.fullName || "Not added"}</p>
                </div>
                <div className="rounded-3xl bg-slate-50 p-5">
                  <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Email</p>
                  <p className="mt-2 text-lg font-semibold text-slate-900 break-all">{profile.email || "Not added"}</p>
                </div>
                <div className="rounded-3xl bg-slate-50 p-5">
                  <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Phone number</p>
                  <p className="mt-2 text-lg font-semibold text-slate-900">{profile.phone || "Not added"}</p>
                </div>
                <div className="rounded-3xl bg-slate-50 p-5">
                  <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Role</p>
                  <p className="mt-2 text-lg font-semibold capitalize text-slate-900">{profile.role || "user"}</p>
                </div>
                <div className="rounded-3xl bg-slate-50 p-5">
                  <p className="text-xs uppercase tracking-[0.2em] text-slate-400">City</p>
                  <p className="mt-2 text-lg font-semibold text-slate-900">{profile.city || "Not added"}</p>
                </div>
                <div className="rounded-3xl bg-slate-50 p-5 sm:col-span-2">
                  <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Joined date</p>
                  <p className="mt-2 text-lg font-semibold text-slate-900">{formatDate(profile.joinedAt)}</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="grid gap-6 lg:grid-cols-[1.02fr_0.98fr]">
          <div className="space-y-6">
            <article className="rounded-[1.75rem] bg-white p-6 shadow-lg shadow-slate-100">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl font-bold text-slate-900">Edit profile</h2>
                  <p className="mt-2 text-sm text-slate-600">Update your name, email, phone number, city, and profile photo.</p>
                </div>
                <div className="flex flex-wrap gap-3">
                  <label className="cursor-pointer rounded-2xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700">
                    Upload photo
                    <input type="file" accept="image/*" className="hidden" onChange={handlePhotoUpload} />
                  </label>
                  <button
                    type="button"
                    onClick={handleRemovePhoto}
                    className="rounded-2xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"
                  >
                    Remove photo
                  </button>
                </div>
              </div>

              <form onSubmit={handleProfileSave} className="mt-5 grid gap-4 sm:grid-cols-2">
                <label className="block sm:col-span-2">
                  <span className="mb-2 block text-sm font-medium text-slate-700">Update name</span>
                  <input value={form.fullName} onChange={(event) => setForm((prev) => ({ ...prev, fullName: event.target.value }))} className={inputClassName} placeholder="Enter full name" />
                </label>
                <label className="block">
                  <span className="mb-2 block text-sm font-medium text-slate-700">Update phone</span>
                  <input value={form.phone} onChange={(event) => setForm((prev) => ({ ...prev, phone: event.target.value }))} className={inputClassName} placeholder="Enter phone number" />
                </label>
                <label className="block">
                  <span className="mb-2 block text-sm font-medium text-slate-700">City</span>
                  <input value={form.city} onChange={(event) => setForm((prev) => ({ ...prev, city: event.target.value }))} className={inputClassName} placeholder="Enter city" />
                </label>
                <label className="block sm:col-span-2">
                  <span className="mb-2 block text-sm font-medium text-slate-700">Email</span>
                  <input value={form.email} onChange={(event) => setForm((prev) => ({ ...prev, email: event.target.value }))} className={inputClassName} placeholder="Enter email address" />
                </label>
                <div className="sm:col-span-2 flex flex-wrap items-center gap-3">
                  <button type="submit" className="rounded-2xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-600">
                    Save changes
                  </button>
                  {saveMessage ? <p className="text-sm font-medium text-emerald-700">{saveMessage}</p> : null}
                </div>
              </form>
            </article>

            <article className="rounded-[1.75rem] bg-white p-6 shadow-lg shadow-slate-100">
              <h2 className="text-xl font-bold text-slate-900">Change password</h2>
              <p className="mt-2 text-sm leading-6 text-slate-600">
                Use the existing password reset flow to securely change your password for this account.
              </p>
              <div className="mt-5 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={handlePasswordReset}
                  disabled={passwordLoading}
                  className="rounded-2xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-600 disabled:cursor-not-allowed disabled:opacity-70"
                >
                  {passwordLoading ? "Sending..." : "Send password reset email"}
                </button>
                {passwordMessage ? <p className="text-sm font-medium text-emerald-700">{passwordMessage}</p> : null}
                {passwordError ? <p className="text-sm font-medium text-rose-700">{passwordError}</p> : null}
              </div>
            </article>

            <article className="rounded-[1.75rem] bg-white p-6 shadow-lg shadow-slate-100">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl font-bold text-slate-900">Saved PGs</h2>
                  <p className="mt-2 text-sm text-slate-600">Your wishlist of PGs you want to revisit later.</p>
                </div>
                <span className="rounded-full bg-rose-50 px-4 py-2 text-sm font-semibold text-rose-700">{savedPgs.length} saved</span>
              </div>

              {savedPgs.length > 0 ? (
                <div className="mt-5 grid gap-4 md:grid-cols-2">
                  {savedPgs.map((listing) => (
                    <article key={listing._id} className="overflow-hidden rounded-[1.5rem] border border-slate-100 bg-slate-50">
                      <div className="aspect-[4/3] overflow-hidden bg-slate-100">
                        <img src={listing.image} alt={listing.name} className="h-full w-full object-cover" />
                      </div>
                      <div className="p-4">
                        <h3 className="text-lg font-semibold text-slate-900">{listing.name}</h3>
                        <p className="mt-1 text-sm text-slate-500">{listing.location}</p>
                        <p className="mt-3 text-sm text-slate-600">{listing.address}</p>
                        <div className="mt-4 grid grid-cols-2 gap-3">
                          <button type="button" onClick={() => openSavedPg(listing)} className="rounded-2xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700 transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700">
                            View PG
                          </button>
                          <button type="button" onClick={() => setSavedPgs(removeSavedPg(listing._id))} className="rounded-2xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white transition hover:bg-rose-600">
                            Remove
                          </button>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              ) : (
                <div className="mt-5 rounded-3xl border border-dashed border-slate-200 bg-slate-50 p-6 text-sm text-slate-500">
                  No PGs saved yet. Use the save button from Browse PG or the details page to build your wishlist.
                </div>
              )}
            </article>
          </div>

          <div className="space-y-6">
            <article className="rounded-[1.75rem] bg-white p-6 shadow-lg shadow-slate-100">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl font-bold text-slate-900">Booking summary</h2>
                  <p className="mt-2 text-sm text-slate-600">A quick overview of your booking activity.</p>
                </div>
              </div>

              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <div className="rounded-3xl bg-slate-50 p-5">
                  <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Total bookings</p>
                  <p className="mt-2 text-3xl font-bold text-slate-900">{bookingSummary.total}</p>
                </div>
                <div className="rounded-3xl bg-slate-50 p-5">
                  <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Confirmed</p>
                  <p className="mt-2 text-3xl font-bold text-slate-900">{bookingSummary.confirmed}</p>
                </div>
                <div className="rounded-3xl bg-slate-50 p-5">
                  <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Pending</p>
                  <p className="mt-2 text-3xl font-bold text-slate-900">{bookingSummary.pending}</p>
                </div>
                <div className="rounded-3xl bg-slate-50 p-5">
                  <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Confirmed spend</p>
                  <p className="mt-2 text-3xl font-bold text-slate-900">{formatCurrency(bookingSummary.spent)}</p>
                </div>
              </div>
            </article>

            <article className="rounded-[1.75rem] bg-white p-6 shadow-lg shadow-slate-100">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl font-bold text-slate-900">Recent bookings</h2>
                  <p className="mt-2 text-sm text-slate-600">Latest stays and reservation activity.</p>
                </div>
                <button type="button" onClick={() => navigate("/user/booking")} className="rounded-2xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700">
                  Open My Bookings
                </button>
              </div>

              {bookings.length > 0 ? (
                <div className="mt-5 space-y-4">
                  {bookings.slice(0, 4).map((booking) => (
                    <article key={booking._id} className="rounded-3xl border border-slate-100 bg-slate-50 p-4">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <h3 className="text-base font-semibold text-slate-900">{booking.listing?.name || "PG booking"}</h3>
                          <p className="mt-1 text-sm text-slate-500">{booking.listing?.location || "N/A"} - {formatDate(booking.bookingDate)}</p>
                        </div>
                        <span className="rounded-full bg-white px-3 py-1 text-sm font-semibold text-slate-700">{booking.status}</span>
                      </div>
                      <div className="mt-4 grid gap-3 text-sm text-slate-600 sm:grid-cols-2">
                        <p><span className="font-semibold text-slate-900">Amount:</span> {formatCurrency(booking.amount)}</p>
                        <p><span className="font-semibold text-slate-900">Payment:</span> {booking.paymentMethod || "Not recorded"}</p>
                      </div>
                    </article>
                  ))}
                </div>
              ) : (
                <div className="mt-5 rounded-3xl border border-dashed border-slate-200 bg-slate-50 p-6 text-sm text-slate-500">
                  You do not have any bookings yet. Start from Browse PG and book a stay to see activity here.
                </div>
              )}
            </article>
          </div>
        </section>
      </div>
    </div>
  );
};

export default UserProfile;


