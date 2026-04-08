import { getLocalBookings, getStoredUserRole, normalizeListing, readStorage, writeStorage } from "../admin/landlordData";

const userProfileStorageKey = "pgfinder.userProfile";
const savedPgsStorageKey = "pgfinder.user.savedPgs";
export const savedPgsUpdatedEvent = "pgfinder:saved-pgs-updated";

export const toDisplayNameFromEmail = (email) => {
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

export const getStoredUserProfile = () => readStorage(userProfileStorageKey, null);

export const ensureStoredUserProfile = (seed = {}) => {
  const existing = getStoredUserProfile() || {};
  const nextProfile = {
    fullName: "",
    email: "",
    phone: "",
    city: "",
    role: getStoredUserRole() || "user",
    joinedAt: new Date().toISOString(),
    photo: "",
    ...existing,
    ...seed,
  };

  if (!String(nextProfile.fullName || "").trim()) {
    nextProfile.fullName = toDisplayNameFromEmail(nextProfile.email);
  }

  if (!String(nextProfile.role || "").trim()) {
    nextProfile.role = "user";
  }

  if (!String(nextProfile.joinedAt || "").trim()) {
    nextProfile.joinedAt = new Date().toISOString();
  }

  writeStorage(userProfileStorageKey, nextProfile);
  return nextProfile;
};

export const saveStoredUserProfile = (updates = {}) => {
  const current = ensureStoredUserProfile();
  const nextProfile = {
    ...current,
    ...updates,
  };

  if (!String(nextProfile.fullName || "").trim()) {
    nextProfile.fullName = toDisplayNameFromEmail(nextProfile.email);
  }

  writeStorage(userProfileStorageKey, nextProfile);
  return nextProfile;
};

export const getSavedPgs = () => readStorage(savedPgsStorageKey, []);

export const isPgSaved = (listingId) =>
  getSavedPgs().some((item) => String(item?._id) === String(listingId));

export const saveSavedPgs = (listings) => {
  writeStorage(savedPgsStorageKey, listings);
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(savedPgsUpdatedEvent));
  }
  return listings;
};

export const toggleSavedPg = (listing) => {
  const normalized = normalizeListing(listing);
  const saved = getSavedPgs();
  const exists = saved.some((item) => String(item?._id) === String(normalized._id));

  if (exists) {
    return saveSavedPgs(saved.filter((item) => String(item?._id) !== String(normalized._id)));
  }

  return saveSavedPgs([normalized, ...saved]);
};

export const removeSavedPg = (listingId) =>
  saveSavedPgs(getSavedPgs().filter((item) => String(item?._id) !== String(listingId)));

export const getCurrentUserBookingSummary = () => {
  if (typeof window === "undefined") {
    return {
      total: 0,
      confirmed: 0,
      pending: 0,
      recentBookings: [],
    };
  }

  const currentUserId = window.localStorage.getItem("userId");
  const bookings = getLocalBookings().filter((booking) => String(booking.userId || "") === String(currentUserId || ""));

  return {
    total: bookings.length,
    confirmed: bookings.filter((booking) => booking.status === "Confirmed").length,
    pending: bookings.filter((booking) => booking.status === "Pending").length,
    recentBookings: bookings
      .slice()
      .sort((left, right) => new Date(right.booking_date || right.bookingDate || 0) - new Date(left.booking_date || left.bookingDate || 0))
      .slice(0, 3),
  };
};
