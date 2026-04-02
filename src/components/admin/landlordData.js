const landlordListingsStorageKey = "pgfinder.landlord.listings";
const localBookingStorageKey = "pgfinder.bookings";
const bookingStatusStorageKey = "pgfinder.admin.bookingStatus";
const localReviewsStorageKey = "pgfinder.reviews";
const userProfileStorageKey = "pgfinder.userProfile";
const userRoleStorageKey = "pgfinder.userRole";

const defaultListings = [
  {
    _id: "landlord-1",
    name: "Maple Residency",
    location: "Ahmedabad",
    address: "Navrangpura, near commerce six roads",
    facilities: "wifi, ac, laundry, housekeeping, cctv",
    roomType: "Single Premium",
    occupancy: "Single",
    availableRooms: 6,
    totalRooms: 18,
    rent: 9800,
    rating: 4.8,
    image:
      "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=1200&q=80",
    status: "Active",
    genderPreference: "Any",
    description: "Modern furnished PG for students and working professionals with strong maintenance support.",
    ownerName: "You",
    updatedAt: "2026-03-30T07:30:00.000Z",
    featured: true,
  },
  {
    _id: "landlord-2",
    name: "Riverfront Stay",
    location: "Surat",
    address: "Vesu main road, opposite business hub",
    facilities: "wifi, food, parking, security, biometric entry",
    roomType: "Double Sharing",
    occupancy: "Double",
    availableRooms: 4,
    totalRooms: 12,
    rent: 7600,
    rating: 4.4,
    image:
      "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=1200&q=80",
    status: "Active",
    genderPreference: "Male",
    description: "Reliable mid-budget property with meals included and close commute access.",
    ownerName: "You",
    updatedAt: "2026-03-29T10:15:00.000Z",
    featured: false,
  },
  {
    _id: "landlord-3",
    name: "Scholar House",
    location: "Rajkot",
    address: "Kalawad road, near engineering college",
    facilities: "wifi, study room, purifier, laundry, common kitchen",
    roomType: "Triple",
    occupancy: "Triple",
    availableRooms: 9,
    totalRooms: 20,
    rent: 6200,
    rating: 4.6,
    image:
      "https://images.unsplash.com/photo-1484154218962-a197022b5858?auto=format&fit=crop&w=1200&q=80",
    status: "Maintenance",
    genderPreference: "Female",
    description: "Student-focused PG with quiet study support and practical shared amenities.",
    ownerName: "You",
    updatedAt: "2026-03-28T15:45:00.000Z",
    featured: false,
  },
];

const safeParse = (value, fallback) => {
  try {
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
};

export const createLocalId = (prefix) => `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

export const readStorage = (key, fallback) => {
  if (typeof window === "undefined") {
    return fallback;
  }

  return safeParse(window.localStorage.getItem(key), fallback);
};

export const writeStorage = (key, value) => {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.setItem(key, JSON.stringify(value));
};

export const getStoredUserProfile = () => readStorage(userProfileStorageKey, null);

export const getStoredUserRole = () => {
  if (typeof window === "undefined") {
    return "user";
  }

  return window.localStorage.getItem(userRoleStorageKey) || "user";
};

export const setStoredUserRole = (role) => {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.setItem(userRoleStorageKey, role);
};

export const clearSessionStorage = () => {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.removeItem("userId");
  window.localStorage.removeItem(userProfileStorageKey);
  window.localStorage.removeItem(userRoleStorageKey);
};

export const normalizeListing = (listing = {}, index = 0) => {
  const rentValue = Number(listing.rent ?? listing.price ?? 0);
  const totalRooms = Number(listing.totalRooms ?? listing.availableRooms ?? 0);
  const availableRooms = Number(listing.availableRooms ?? totalRooms ?? 0);

  return {
    _id: listing._id || listing.id || createLocalId(`listing-${index}`),
    name: listing.name || "Untitled PG",
    location: listing.location || "N/A",
    address: listing.address || "Address not provided",
    facilities: listing.facilities || "",
    roomType: listing.roomType || listing.sharing || "Standard",
    occupancy: listing.occupancy || listing.sharing || "Any",
    availableRooms,
    totalRooms,
    rent: Number.isFinite(rentValue) ? rentValue : 0,
    rating: Number(listing.rating ?? 0),
    image: listing.image || "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=1200&q=80",
    status: listing.status || "Active",
    genderPreference: listing.genderPreference || "Any",
    description: listing.description || "No description added yet.",
    ownerName: listing.ownerName || "You",
    updatedAt: listing.updatedAt || new Date().toISOString(),
    featured: Boolean(listing.featured),
  };
};

export const getLandlordListings = () => {
  const stored = readStorage(landlordListingsStorageKey, []);

  if (Array.isArray(stored) && stored.length > 0) {
    return stored.map(normalizeListing);
  }

  const seeded = defaultListings.map(normalizeListing);
  writeStorage(landlordListingsStorageKey, seeded);
  return seeded;
};

export const saveLandlordListings = (listings) => {
  const normalized = Array.isArray(listings) ? listings.map(normalizeListing) : [];
  writeStorage(landlordListingsStorageKey, normalized);
  return normalized;
};

export const getFacilityList = (listing) =>
  String(listing?.facilities || "")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);

export const getBookingStatusMap = () => readStorage(bookingStatusStorageKey, {});

export const saveBookingStatusMap = (value) => {
  writeStorage(bookingStatusStorageKey, value);
  return value;
};

export const getLocalBookings = () => readStorage(localBookingStorageKey, []);

export const saveLocalBookings = (bookings) => {
  writeStorage(localBookingStorageKey, bookings);
  return bookings;
};

export const getReviews = () => readStorage(localReviewsStorageKey, []);

export const saveReviews = (reviews) => {
  writeStorage(localReviewsStorageKey, reviews);
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event("pgfinder:reviews-updated"));
  }
  return reviews;
};

export const formatCurrency = (value) => `INR ${Number(value || 0).toLocaleString("en-IN")}`;

export const formatDate = (value, fallback = "N/A") => {
  if (!value) {
    return fallback;
  }

  const parsedDate = new Date(value);

  if (Number.isNaN(parsedDate.getTime())) {
    return fallback;
  }

  return parsedDate.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

export const enrichBooking = (booking, listingMap = {}, statusMap = {}) => {
  const nestedPg = booking.pg_id && typeof booking.pg_id !== "string" ? booking.pg_id : null;
  const listingId = nestedPg?._id || booking.pgId || booking.pg_id;
  const fallbackListing = listingMap[listingId] || {};
  const listing = normalizeListing({
    ...fallbackListing,
    ...nestedPg,
    _id: listingId || fallbackListing._id,
    name: nestedPg?.name || booking.pgName || fallbackListing.name,
    location: nestedPg?.location || booking.pgLocation || fallbackListing.location,
    address: nestedPg?.address || fallbackListing.address,
    facilities: nestedPg?.facilities || fallbackListing.facilities,
    roomType: nestedPg?.roomType || fallbackListing.roomType,
    occupancy: nestedPg?.occupancy || fallbackListing.occupancy,
    availableRooms: nestedPg?.availableRooms || fallbackListing.availableRooms,
    rent: nestedPg?.rent || booking.amount || fallbackListing.rent,
    image: nestedPg?.image || fallbackListing.image,
  });

  const user = booking.user_id && typeof booking.user_id !== "string" ? booking.user_id : null;
  const status = statusMap[booking._id] || booking.status || "Pending";
  const userName =
    booking.userName ||
    (user ? `${user.firstName || ""} ${user.lastName || ""}`.trim() || user.email : "") ||
    booking.userEmail ||
    "Guest user";

  return {
    ...booking,
    listing,
    status,
    userName,
    userEmail: booking.userEmail || user?.email || "N/A",
    paymentMethod: booking.paymentMethod || "Not recorded",
    amount: Number(booking.amount ?? listing.rent ?? 0),
    bookingSource: booking.bookingSource || (String(booking._id || "").startsWith("local-") ? "Local" : "API"),
    bookingDate: booking.booking_date || booking.bookingDate || booking.createdAt,
  };
};

export const getOverviewMetrics = (listings, bookings, reviews) => {
  const activeListings = listings.filter((item) => item.status === "Active").length;
  const totalRooms = listings.reduce((sum, item) => sum + Number(item.totalRooms || 0), 0);
  const occupiedRooms = listings.reduce(
    (sum, item) => sum + Math.max(Number(item.totalRooms || 0) - Number(item.availableRooms || 0), 0),
    0
  );
  const occupancyRate = totalRooms ? Math.round((occupiedRooms / totalRooms) * 100) : 0;
  const approvedBookings = bookings.filter((item) => item.status === "Approved" || item.status === "Confirmed").length;
  const pendingBookings = bookings.filter((item) => item.status === "Pending").length;
  const monthlyRevenue = approvedBookings
    ? bookings
        .filter((item) => item.status === "Approved" || item.status === "Confirmed")
        .reduce((sum, item) => sum + Number(item.amount || 0), 0)
    : listings.reduce((sum, item) => sum + (Number(item.totalRooms || 0) - Number(item.availableRooms || 0)) * Number(item.rent || 0), 0);
  const reviewAverage = reviews.length
    ? (reviews.reduce((sum, item) => sum + Number(item.rating || 0), 0) / reviews.length).toFixed(1)
    : "0.0";

  return {
    activeListings,
    totalListings: listings.length,
    occupancyRate,
    approvedBookings,
    pendingBookings,
    monthlyRevenue,
    reviewAverage,
  };
};

