import { getLocalBookings, getStoredUserRole, normalizeListing, readStorage, writeStorage } from "../admin/landlordData";

const userProfileStorageKey = "pgfinder.userProfile";
const userDirectoryStorageKey = "pgfinder.userDirectory";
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

const normalizeString = (value) => String(value || "").trim();

const normalizeDirectoryKey = (value) => normalizeString(value).toLowerCase();

const getPrimaryPhoneValue = (...values) =>
  values
    .map((value) => normalizeString(value))
    .find(Boolean) || "";

export const getUserDirectory = () => {
  const directory = readStorage(userDirectoryStorageKey, {});
  return directory && typeof directory === "object" ? directory : {};
};

export const findUserDirectoryEntry = ({ userId, email } = {}) => {
  const directory = getUserDirectory();
  const normalizedEmail = normalizeDirectoryKey(email);

  if (userId && directory[userId]) {
    return { key: userId, value: directory[userId] };
  }

  if (normalizedEmail && directory[normalizedEmail]) {
    return { key: normalizedEmail, value: directory[normalizedEmail] };
  }

  const matchedEntry = Object.entries(directory).find(([, value]) => {
    const entryEmail = value?.userEmail || value?.email || "";
    return normalizedEmail && normalizeDirectoryKey(entryEmail) === normalizedEmail;
  });

  if (!matchedEntry) {
    return { key: "", value: null };
  }

  const [key, value] = matchedEntry;
  return { key, value };
};

export const saveUserDirectoryEntry = ({
  userId,
  email,
  fullName,
  phone,
  city,
  role,
  joinedAt,
  lastActiveAt,
  status,
} = {}) => {
  const directory = getUserDirectory();
  const normalizedEmail = normalizeDirectoryKey(email);
  const existingEntry = findUserDirectoryEntry({ userId, email });
  const existingValue = existingEntry.value || {};
  const canonicalKey = userId || normalizedEmail;

  if (!canonicalKey) {
    return null;
  }

  const resolvedRole = normalizeString(role) || existingValue.role || "user";
  const nextValue = {
    ...existingValue,
    userName: normalizeString(fullName) || existingValue.userName || toDisplayNameFromEmail(email),
    userEmail: normalizeString(email) || existingValue.userEmail || "N/A",
    phone: getPrimaryPhoneValue(phone, existingValue.phone),
    city: normalizeString(city) || existingValue.city || "",
    role: resolvedRole,
    joinedAt: normalizeString(joinedAt) || existingValue.joinedAt || new Date().toISOString(),
    lastActiveAt: normalizeString(lastActiveAt) || new Date().toISOString(),
    status: normalizeString(status) || existingValue.status || (resolvedRole === "owner" ? "Approved" : "Active"),
  };

  const nextDirectory = { ...directory };

  if (existingEntry.key && existingEntry.key !== canonicalKey) {
    delete nextDirectory[existingEntry.key];
  }

  nextDirectory[canonicalKey] = nextValue;
  writeStorage(userDirectoryStorageKey, nextDirectory);
  return nextValue;
};

export const getUserPhoneValue = (...values) => getPrimaryPhoneValue(...values);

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

  nextProfile.phone = normalizeString(nextProfile.phone);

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

  nextProfile.phone = normalizeString(nextProfile.phone);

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
