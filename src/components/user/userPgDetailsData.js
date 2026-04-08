const selectedUserPgStorageKey = "pgfinder.user.selectedPg";

const safeParse = (value, fallback) => {
  try {
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
};

export const saveSelectedUserPg = (listing) => {
  if (typeof window === "undefined" || !listing) {
    return;
  }

  window.sessionStorage.setItem(selectedUserPgStorageKey, JSON.stringify(listing));
};

export const readSelectedUserPg = () => {
  if (typeof window === "undefined") {
    return null;
  }

  return safeParse(window.sessionStorage.getItem(selectedUserPgStorageKey), null);
};

export const getListingGallery = (listing = {}) => {
  const rawGallery = Array.isArray(listing.gallery)
    ? listing.gallery
    : Array.isArray(listing.images)
      ? listing.images
      : typeof listing.gallery === "string"
        ? listing.gallery.split(",")
        : typeof listing.images === "string"
          ? listing.images.split(",")
          : [];

  const cleanedGallery = rawGallery
    .map((item) => String(item || "").trim())
    .filter(Boolean);

  const mainImage = String(listing.image || "").trim();
  const combinedGallery = mainImage ? [mainImage, ...cleanedGallery] : cleanedGallery;

  return Array.from(new Set(combinedGallery));
};

export const getListingRules = (listing = {}) => {
  const genderPreference = String(listing.genderPreference || "Any").trim();
  const occupancy = String(listing.occupancy || "Shared").trim();

  return [
    "A valid government ID is required at the time of check-in.",
    genderPreference.toLowerCase() === "any"
      ? "This PG is open to all residents as listed by the landlord."
      : `This PG is listed for ${genderPreference.toLowerCase()} residents.`,
    `Room allocation follows the selected ${occupancy.toLowerCase()} setup and current availability.`,
    "Monthly rent and any deposit must be paid on time as agreed with the landlord.",
    "Keep noise low after 10 PM and maintain cleanliness in shared spaces.",
    "Visitor entry, smoking, alcohol, and pets are subject to landlord approval.",
  ];
};

