const landlordListingsStorageKey = "pgfinder.landlord.listings";
export const landlordListingsUpdatedEvent = "pgfinder:listings-updated";
export const bookingsUpdatedEvent = "pgfinder:bookings-updated";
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
    contactNumber: "9891201101",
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
    contactNumber: "9891201102",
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
    contactNumber: "9891201103",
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
const knownListingFallbacks = [
  {
    name: "Sunrise PG",
    location: "ahmedabad",
    address: "Sector 14, Near City Mall",
    description: "Comfortable PG with dependable WiFi, practical shared spaces, and easy access to nearby shopping.",
    image: "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=1200&q=80",
    facilities: "wifi, common kitchen",
    roomType: "Single AC",
    occupancy: "Single",
    availableRooms: 5,
    totalRooms: 5,
    rent: 6500,
    rating: 4.7,
    contactNumber: "9890001111",
  },
  {
    name: "Elite Residency",
    location: "rajkot",
    address: "Vidhyanagar, Near Tech Park",
    description: "Well-kept PG near major study and work hubs with AC rooms and everyday convenience amenities.",
    image: "https://images.unsplash.com/photo-1494526585095-c41746248156?auto=format&fit=crop&w=1200&q=80",
    facilities: "ac, laundry",
    roomType: "3-Bed Room",
    occupancy: "Triple",
    availableRooms: 2,
    totalRooms: 2,
    rent: 9000,
    rating: 4.8,
    contactNumber: "9890003333",
  },
  {
    name: "Urban Nest PG",
    location: "ahmedabad",
    address: "Navrangpura, Near Municipal Market",
    description: "City-centered stay suited for students and professionals who want a simple, connected daily routine.",
    image: "https://images.unsplash.com/photo-1502672023488-70e25813eb80?auto=format&fit=crop&w=1200&q=80",
    facilities: "wifi",
    roomType: "Standard",
    occupancy: "Any",
    availableRooms: 3,
    totalRooms: 3,
    rent: 8000,
    rating: 4.2,
    contactNumber: "9890011111",
  },
  {
    name: "Happy Homes PG",
    location: "surat",
    address: "Adajan, Near Star Bazaar",
    description: "Comfort-focused property with meal service and added daily essentials for a smoother shared stay.",
    image: "https://images.unsplash.com/photo-1502005097973-6a7082348e28?auto=format&fit=crop&w=1200&q=80",
    facilities: "food, wifi, laundry",
    roomType: "Standard",
    occupancy: "Any",
    availableRooms: 2,
    totalRooms: 2,
    rent: 7000,
    rating: 4.1,
    contactNumber: "9890017777",
  },
  {
    name: "Nanshi's PG",
    location: "surat",
    address: "Vesu, Near VR Mall",
    description: "Premium Surat PG with housekeeping, food support, and a polished setup for a comfortable daily stay.",
    image: "https://images.unsplash.com/photo-1505692952047-1a78307da8f2?auto=format&fit=crop&w=1200&q=80",
    facilities: "wifi, food, housekeeping, laundry",
    roomType: "Single",
    occupancy: "Single",
    availableRooms: 4,
    totalRooms: 4,
    rent: 40000,
    rating: 4.3,
    contactNumber: "9890013333",
  },
  {
    name: "Leela PG",
    location: "banglore",
    address: "Whitefield, Near ITPL Main Road",
    description: "Work-friendly PG near the IT corridor with reliable WiFi, laundry support, and secure shared living.",
    image: "https://images.pexels.com/photos/14614673/pexels-photo-14614673.jpeg?cs=srgb&dl=pexels-hiba-q-omar-106562569-14614673.jpg&fm=jpg",
    facilities: "wifi, laundry, security, parking",
    roomType: "Double",
    occupancy: "Double",
    availableRooms: 3,
    totalRooms: 3,
    rent: 10000,
    rating: 4.0,
    contactNumber: "9890014444",
  },
  {
    name: "Gold Nest",
    location: "udaipur",
    address: "Hiran Magri, Sector 4",
    description: "Comfortable Udaipur PG with parking, AC rooms, and a balanced setup for students and working residents.",
    image: "/images/gold-nest-user.jpg",
    facilities: "wifi, ac, parking, laundry",
    roomType: "Triple",
    occupancy: "Triple",
    availableRooms: 5,
    totalRooms: 5,
    rent: 15500,
    rating: 4.1,
    contactNumber: "9890015555",
  },
];

const getListingFallbackKey = (listing = {}) => {
  const name = String(listing.name || "").trim().toLowerCase();
  const location = String(listing.location || "").trim().toLowerCase();
  return name ? `${name}::${location}` : "";
};

const knownListingFallbackMap = new Map(
  knownListingFallbacks.map((listing) => [getListingFallbackKey(listing), listing])
);

export const getListingDescription = (listing = {}) => {
  const fallback = knownListingFallbackMap.get(getListingFallbackKey(listing)) || {};
  return hasMeaningfulValue(listing.description, ["no description added yet."])
    ? listing.description
    : fallback.description || "No description added yet.";
};

export const getListingImage = (listing = {}) => {
  const fallback = knownListingFallbackMap.get(getListingFallbackKey(listing)) || {};
  const normalizedImage = String(listing.image || "").trim();

  if (fallback.image) {
    return fallback.image;
  }

  return hasMeaningfulValue(normalizedImage)
    ? normalizedImage
    : "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=1200&q=80";
};

export const getListingContactNumber = (listing = {}) => {
  const fallback = knownListingFallbackMap.get(getListingFallbackKey(listing)) || {};
  const value = String(listing.contactNumber ?? listing.phone ?? listing.mobile ?? "").trim();
  return hasMeaningfulValue(value) ? value : String(fallback.contactNumber ?? "").trim();
};

const hasMeaningfulValue = (value, placeholders = []) => {
  const normalized = String(value || "").trim().toLowerCase();
  return Boolean(normalized) && !placeholders.includes(normalized);
};

const safeParse = (value, fallback) => {
  try {
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
};

const normalizeFacilities = (value) => {
  if (Array.isArray(value)) {
    return value
      .map((item) => {
        if (typeof item === "string") {
          return item.trim();
        }

        if (item && typeof item === "object") {
          return String(item.name || item.label || item.value || "").trim();
        }

        return String(item || "").trim();
      })
      .filter(Boolean)
      .join(", ");
  }

  if (value && typeof value === "object") {
    return Object.values(value)
      .map((item) => String(item || "").trim())
      .filter(Boolean)
      .join(", ");
  }

  return String(value || "").trim();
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
  const fallback = knownListingFallbackMap.get(getListingFallbackKey(listing)) || {};
  const rentValue = Number(listing.rent ?? listing.price ?? fallback.rent ?? 0);
  const totalRooms = Number(listing.totalRooms ?? fallback.totalRooms ?? listing.availableRooms ?? fallback.availableRooms ?? 0);
  const availableRooms = Number(listing.availableRooms ?? fallback.availableRooms ?? totalRooms ?? 0);

  return {
    _id: listing._id || listing.id || createLocalId(`listing-${index}`),
    name: listing.name || fallback.name || "Untitled PG",
    location: listing.location || fallback.location || "N/A",
    address: hasMeaningfulValue(listing.address, ["address not provided", "address not available"])
      ? listing.address
      : fallback.address || "Address not provided",
    facilities: (() => {
      const listingFacilities = normalizeFacilities(listing.facilities);
      const fallbackFacilities = normalizeFacilities(fallback.facilities);

      if (!hasMeaningfulValue(listingFacilities)) {
        return fallbackFacilities;
      }

      if (!hasMeaningfulValue(fallbackFacilities)) {
        return listingFacilities;
      }

      const mergedFacilities = Array.from(
        new Set(
          `${listingFacilities}, ${fallbackFacilities}`
            .split(",")
            .map((item) => item.trim())
            .filter(Boolean)
        )
      );

      return mergedFacilities.join(", ");
    })(),
    roomType: listing.roomType || listing.sharing || fallback.roomType || "Standard",
    occupancy: listing.occupancy || listing.sharing || fallback.occupancy || "Any",
    availableRooms,
    totalRooms,
    rent: Number.isFinite(rentValue) ? rentValue : 0,
    rating: Number(listing.rating ?? fallback.rating ?? 0),
    image: getListingImage(listing),
    contactNumber: getListingContactNumber(listing),
    status: listing.status || "Active",
    genderPreference: listing.genderPreference || "Any",
    description: getListingDescription(listing),
    ownerName: listing.ownerName || "You",
    updatedAt: listing.updatedAt || new Date().toISOString(),
    featured: Boolean(listing.featured),
  };
};

export const getLandlordListings = () => {
  const stored = readStorage(landlordListingsStorageKey, []);

  if (Array.isArray(stored) && stored.length > 0) {
    const defaultMap = new Map(defaultListings.map((listing) => [listing._id, listing]));
    const normalized = stored.map((listing, index) =>
      normalizeListing({
        ...(defaultMap.get(listing?._id) || {}),
        ...listing,
        contactNumber: listing?.contactNumber || defaultMap.get(listing?._id)?.contactNumber || "",
      }, index)
    );

    writeStorage(landlordListingsStorageKey, normalized);
    return normalized;
  }

  const seeded = defaultListings.map(normalizeListing);
  writeStorage(landlordListingsStorageKey, seeded);
  return seeded;
};

export const saveLandlordListings = (listings) => {
  const normalized = Array.isArray(listings) ? listings.map(normalizeListing) : [];
  writeStorage(landlordListingsStorageKey, normalized);
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(landlordListingsUpdatedEvent));
  }
  return normalized;
};

export const getFacilityList = (listing) =>
  normalizeFacilities(listing?.facilities)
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
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(bookingsUpdatedEvent));
  }
  return bookings;
};

export const getReviews = () => readStorage(localReviewsStorageKey, []);

export const getListingReviewSummary = (listing = {}) => {
  const listingKey = getListingFallbackKey(listing);
  const matchingReviews = getReviews().filter((review) => {
    const reviewKey = getListingFallbackKey({
      name: review.pgName,
      location: review.pgLocation,
    });
    return reviewKey && reviewKey === listingKey;
  });

  if (!matchingReviews.length) {
    return {
      averageRating: Number(listing.rating || 0),
      reviewCount: 0,
    };
  }

  const averageRating = matchingReviews.reduce((sum, review) => sum + Number(review.rating || 0), 0) / matchingReviews.length;

  return {
    averageRating,
    reviewCount: matchingReviews.length,
  };
};

export const getListingReviews = (listing = {}) => {
  const listingKey = getListingFallbackKey(listing);

  return getReviews()
    .filter((review) => {
      const reviewKey = getListingFallbackKey({
        name: review.pgName,
        location: review.pgLocation,
      });
      return reviewKey && reviewKey === listingKey;
    })
    .sort((left, right) => new Date(right.createdAt || 0) - new Date(left.createdAt || 0));
};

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







