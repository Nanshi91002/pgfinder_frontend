import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import {
  getFacilityList,
  getLandlordListings,
  getListingDescription,
  getListingImage,
  getListingReviewSummary,
  landlordListingsUpdatedEvent,
  normalizeListing,
} from "../components/admin/landlordData";
import { saveSelectedUserPg } from "../components/user/userPgDetailsData";
import { getSavedPgs, savedPgsUpdatedEvent, toggleSavedPg } from "../components/user/userAccountData";

const fallbackPgs = [
  {
    _id: "1",
    name: "Sunrise PG",
    location: "ahmedabad",
    address: "Sector 14, Near City Mall",
    description: "Comfortable PG with dependable WiFi, practical shared spaces, and easy access to nearby shopping.",
    facilities: "wifi, common kitchen",
    roomType: "Single Ac",
    occupancy: "Single",
    rating: 4.7,
    availableRooms: 5,
    rent: 6500,
    contactNumber: "9890001111",
    image:
      "https://plus.unsplash.com/premium_photo-1705262413765-5fe7a310d4e6?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MTl8fHJvb218ZW58MHx8MHx8fDA%3D",
  },
  {
    _id: "2",
    name: "Comfort Stay PG",
    location: "surat",
    address: "501, upper street, Dmart",
    description: "Budget-friendly stay with meal support and a convenient neighborhood setup for day-to-day living.",
    facilities: "food",
    roomType: "Double Bed Room",
    occupancy: "Double",
    rating: "5.00",
    rent: 7500,
    availableRooms: "9",
    contactNumber: "9890002222",
    image:
      "https://images.unsplash.com/photo-1577926866949-c1ed2147d862?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MzJ8fHJvb218ZW58MHx8MHx8fDA%3D",
  },
  {
    _id: "3",
    name: "Elite Residency",
    location: "rajkot",
    address: "Vidhyanagar, Near Tech Park",
    description: "Well-kept PG near major study and work hubs with AC rooms and everyday convenience amenities.",
    facilities: "ac, laundry",
    roomType: "3-Bed Room",
    occupancy: "Triple",
    rating: 4.8,
    availableRooms: 2,
    rent: 9000,
    contactNumber: "9890003333",
    image:
      "https://plus.unsplash.com/premium_photo-1684338795288-097525d127f0?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8ODF8fHJvb218ZW58MHx8MHx8fDA%3D",
  },
  {
    _id: "4",
    name: "Shiv Residency",
    location: "Ahmedabad",
    address: "Paldi, Near Bus Stand",
    description: "Premium single rooms with breakfast service and a quieter setup for working professionals.",
    facilities: "ac, wifi, breakfast",
    roomType: "Single Deluxe",
    occupancy: "Single",
    rating: 4.9,
    availableRooms: 3,
    rent: 15000,
    contactNumber: "9890004444",
    image:
      "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=1200&q=80",
  },
  {
    _id: "5",
    name: "Lotus PG",
    location: "Surat",
    address: "Majura Gate, Near Bus Depot",
    description: "Balanced mid-range PG with food, laundry, and reliable connectivity near transit points.",
    facilities: "wifi, food, laundry",
    roomType: "Double Sharing",
    occupancy: "Double",
    rating: 4.5,
    availableRooms: 7,
    rent: 7200,
    contactNumber: "9890005555",
    image:
      "https://images.unsplash.com/photo-1570129477492-45c003edd2be?auto=format&fit=crop&w=1200&q=80",
  },
  {
    _id: "6",
    name: "Gem Inn",
    location: "Ahmedabad",
    address: "Navrangpura, Near Khanpur",
    description: "Well-maintained premium stay offering housekeeping and a smoother daily routine in the city.",
    facilities: "ac, wifi, housekeeping",
    roomType: "Single Premium",
    occupancy: "Single",
    rating: 4.6,
    availableRooms: 4,
    rent: 8500,
    contactNumber: "9890006666",
    image:
      "https://images.unsplash.com/photo-1564078516393-cf04bd966897?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8Nnx8cm9vbXxlbnwwfHwwfHx8MA%3D%3D",
  },
  {
    _id: "7",
    name: "Blue Sky PG",
    location: "Rajkot",
    address: "Saurashtra University Rd, Near Mall",
    description: "Shared-living PG with security and kitchen access, suited for students who want value and space.",
    facilities: "ac, shared kitchen, security",
    roomType: "Triple",
    occupancy: "Triple",
    rating: 4.4,
    availableRooms: 9,
    rent: 7900,
    contactNumber: "9890007777",
    image:
      "https://images.unsplash.com/photo-1618221118493-9cfa1a1c00da?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MTl8fGJlZHJvb218ZW58MHx8MHx8fDA%3D",
  },
  {
    _id: "110",
    name: "Papa's Home",
    location: "Ahmedabad",
    address: "Gujrat University,nr cept",
    description: "Compact PG close to campus areas with essential comforts for a simple student lifestyle.",
    facilities: "ac,tv",
    roomType: "Single",
    occupancy: "Double",
    rating: 4.4,
    availableRooms: 9,
    rent: 15000,
    contactNumber: "9890008888",
    image:
      "https://images.unsplash.com/photo-1558882224-dda166733046?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8OHx8cm9vbSUyMGJhY2tncm91bmR8ZW58MHx8MHx8fDA%3D",
  },
  {
    _id: "8",
    name: "Mother's Lap",
    location: "Surat",
    address: "Rangila Bazar",
    description: "Higher-end PG with kitchen access and privacy-focused comfort in a lively part of the city.",
    facilities: "ac,tv,kitchen",
    roomType: "Double",
    occupancy: "Single",
    rating: 5.0,
    availableRooms: 9,
    rent: 25000,
    contactNumber: "9890009999",
    image:
      "https://images.unsplash.com/photo-1612320583354-02dd0cf04612?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8NzV8fHJvb20lMjBiYWNrZ3JvdW5kfGVufDB8fDB8fHww",
  },
  {
    _id: "9",
    name: "TGS Girls Pg",
    location: "Rajkot",
    address: "Moriya Road",
    description: "Girls PG with meal support and security features for a more comfortable everyday stay.",
    facilities: "ac,food,security",
    roomType: "Double",
    occupancy: "Single",
    rating: 3.2,
    availableRooms: 9,
    rent: 5000,
    contactNumber: "9890010000",
    image:
      "https://plus.unsplash.com/premium_photo-1664478290068-f29f0db6cabd?q=80&w=1172&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
  },  {
    _id: "10",
    name: "Urban Nest PG",
    location: "ahmedabad",
    address: "Navrangpura, Near Municipal Market",
    description: "City-centered stay suited for students and professionals who want a simple, connected daily routine.",
    facilities: "wifi",
    roomType: "Standard",
    occupancy: "Any",
    rating: 4.2,
    availableRooms: 3,
    rent: 8000,
    contactNumber: "9890011111",
    image:
      "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=1200&q=80",
  },
  {
    _id: "11",
    name: "Happy Homes PG",
    location: "surat",
    address: "Adajan, Near Star Bazaar",
    description: "Comfort-focused property with meal service and a practical location for daily commuting.",
    facilities: "food, wifi, laundry",
    roomType: "Standard",
    occupancy: "Any",
    rating: 4.1,
    availableRooms: 2,
    rent: 7000,
    contactNumber: "9890017777",
    image:
      "https://images.unsplash.com/photo-1505693534984-c7f5e3f9f2ad?auto=format&fit=crop&w=1200&q=80",
  },  {
    _id: "12",
    name: "Nanshi's PG",
    location: "Surat",
    address: "Vesu, Near VR Mall",
    description: "Spacious premium PG in Vesu with housekeeping and meal support for a hassle-free routine.",
    facilities: "wifi, food, housekeeping",
    roomType: "Single",
    occupancy: "Single",
    rating: 4.3,
    availableRooms: 4,
    rent: 40000,
    contactNumber: "9890013333",
    image:
      "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=1200&q=80",
  },
  {
    _id: "13",
    name: "Leela PG",
    location: "Banglore",
    address: "Whitefield, Near ITPL Main Road",
    description: "Work-friendly PG near the IT corridor with essential services and a commuter-friendly address.",
    facilities: "wifi, laundry, security",
    roomType: "Double",
    occupancy: "Double",
    rating: 4.0,
    availableRooms: 3,
    rent: 10000,
    contactNumber: "9890014444",
    image:
      "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=1200&q=80",
  },
  {
    _id: "14",
    name: "Gold Nest",
    location: "Udaipur",
    address: "Hiran Magri, Sector 4",
    description: "Triple-sharing option with parking and AC, ideal for residents looking for value in Udaipur.",
    facilities: "wifi, ac, parking",
    roomType: "Triple",
    occupancy: "Triple",
    rating: 4.1,
    availableRooms: 5,
    rent: 15500,
    contactNumber: "9890015555",
    image:
      "https://images.unsplash.com/photo-1570129477492-45c003edd2be?auto=format&fit=crop&w=1200&q=80",
  },
];

const budgetRanges = {
  "": { min: "", max: "" },
  "INR 5k-10k": { min: "5000", max: "10000" },
  "INR 10k-20k": { min: "10000", max: "20000" },
  "INR 20k-30k": { min: "20000", max: "30000" },
  "Above INR 30k": { min: "30000", max: "" },
};

const inputClassName =
  "w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100";

const formatCurrency = (value) => `INR ${Number(value || 0).toLocaleString("en-IN")}`;

const getListingMergeKey = (listing) => {
  const normalizedName = String(listing.name || "").trim().toLowerCase();
  const normalizedLocation = String(listing.location || "").trim().toLowerCase();
  return normalizedName ? `${normalizedName}::${normalizedLocation}` : String(listing._id);
};

const hasMeaningfulValue = (value, placeholders = []) => {
  const normalized = String(value || "").trim().toLowerCase();
  return Boolean(normalized) && !placeholders.includes(normalized);
};

const mergeListings = (...groups) => {
  const mergedMap = new Map();

  groups.flat().forEach((item, index) => {
    const normalized = normalizeListing(item, index);
    const key = getListingMergeKey(normalized);
    const existing = mergedMap.get(key);

    mergedMap.set(
      key,
      existing
        ? normalizeListing({
            ...normalized,
            ...existing,
            address: hasMeaningfulValue(existing.address, ["address not provided", "address not available"])
              ? existing.address
              : normalized.address,
            facilities: hasMeaningfulValue(existing.facilities)
              ? existing.facilities
              : normalized.facilities,
            roomType: hasMeaningfulValue(existing.roomType, ["standard"])
              ? existing.roomType
              : normalized.roomType,
            occupancy: hasMeaningfulValue(existing.occupancy, ["any"])
              ? existing.occupancy
              : normalized.occupancy,
            image: hasMeaningfulValue(existing.image)
              ? existing.image
              : normalized.image,
            contactNumber: hasMeaningfulValue(existing.contactNumber)
              ? existing.contactNumber
              : normalized.contactNumber,
            rating: Number(existing.rating || 0) || Number(normalized.rating || 0),
            availableRooms:
              Number(existing.availableRooms ?? 0) > 0 ? existing.availableRooms : normalized.availableRooms,
          })
        : normalized
    );
  });

  return Array.from(mergedMap.values());
};

const getLiveListings = (listings) =>
  listings.filter((listing) => String(listing.status || "Active").toLowerCase() === "active");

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
const Browse = () => {
  const navigate = useNavigate();
  const [pgs, setPgs] = useState(() => mergeListings(getLiveListings(getLandlordListings()), fallbackPgs));
  const [reviewRefreshKey, setReviewRefreshKey] = useState(0);
  const [searchQuery, setSearchQuery] = useState("");
  const [locationFilter, setLocationFilter] = useState("");
  const [minRent, setMinRent] = useState("");
  const [maxRent, setMaxRent] = useState("");
  const [facilitiesFilter, setFacilitiesFilter] = useState("");
  const [budget, setBudget] = useState("");
  const [showDetails, setShowDetails] = useState(false);
  const [savedPgIds, setSavedPgIds] = useState(() => getSavedPgs().map((item) => String(item._id)));
  const [bookingDates, setBookingDates] = useState({});

  const updateBookingDate = (pgId, field, value) => {
    setBookingDates((current) => {
      const key = String(pgId);
      const existing = current[key] || {
        checkIn: getOffsetInputDate(0),
        checkOut: getOffsetInputDate(1),
      };
      const next = { ...existing, [field]: value };

      if (field === "checkIn" && next.checkOut && next.checkOut < value) {
        next.checkOut = value;
      }

      if (field === "checkOut" && next.checkIn && value && value < next.checkIn) {
        next.checkOut = next.checkIn;
      }

      return {
        ...current,
        [key]: next,
      };
    });
  };
  const openDetails = (pg) => {
    saveSelectedUserPg(pg);
    navigate(`/user/pg/${encodeURIComponent(String(pg._id))}`, { state: { selectedPG: pg } });
  };

  const handleToggleSavedPg = (pg) => {
    const nextSaved = toggleSavedPg(pg);
    setSavedPgIds(nextSaved.map((item) => String(item._id)));
  };

  const syncPgs = (apiItems = []) => {
    setPgs(mergeListings(getLiveListings(getLandlordListings()), apiItems, fallbackPgs));
  };

  const fetchPGs = async () => {
    try {
      const res = await axios.get("/pg/pg");
      if (Array.isArray(res.data?.data) && res.data.data.length > 0) {
        syncPgs(res.data.data);
        return;
      }
    } catch (err) {
      console.log(err);
    }

    syncPgs();
  };

  useEffect(() => {
    fetchPGs();

    const handleListingsUpdated = () => {
      syncPgs();
    };

    const handleStorage = (event) => {
      if (event.key === "pgfinder.landlord.listings") {
        syncPgs();
      }

      if (event.key === "pgfinder.reviews") {
        setReviewRefreshKey((value) => value + 1);
      }

      if (event.key === "pgfinder.user.savedPgs") {
        setSavedPgIds(getSavedPgs().map((item) => String(item._id)));
      }
    };

    const handleReviewsUpdated = () => {
      setReviewRefreshKey((value) => value + 1);
    };

    const handleSavedPgsUpdated = () => {
      setSavedPgIds(getSavedPgs().map((item) => String(item._id)));
    };

    window.addEventListener(landlordListingsUpdatedEvent, handleListingsUpdated);
    window.addEventListener("pgfinder:reviews-updated", handleReviewsUpdated);
    window.addEventListener(savedPgsUpdatedEvent, handleSavedPgsUpdated);
    window.addEventListener("storage", handleStorage);
    window.addEventListener("focus", handleReviewsUpdated);

    return () => {
      window.removeEventListener(landlordListingsUpdatedEvent, handleListingsUpdated);
      window.removeEventListener("pgfinder:reviews-updated", handleReviewsUpdated);
      window.removeEventListener(savedPgsUpdatedEvent, handleSavedPgsUpdated);
      window.removeEventListener("storage", handleStorage);
      window.removeEventListener("focus", handleReviewsUpdated);
    };
  }, []);

  const filteredPgs = useMemo(() => {
    return pgs.filter((pg) => {
      const q = searchQuery.trim().toLowerCase();
      const matchesSearch =
        q === "" ||
        (pg.name && pg.name.toLowerCase().includes(q)) ||
        (pg.location && pg.location.toLowerCase().includes(q)) ||
        (pg.address && pg.address.toLowerCase().includes(q));

      const loc = locationFilter.trim().toLowerCase();
      const matchesLocation =
        loc === "" || (pg.location && pg.location.toLowerCase().includes(loc));

      const minValue = Number(minRent);
      const maxValue = Number(maxRent);
      const pgRent = Number(pg.rent);
      const matchesRent =
        (minRent === "" || (!Number.isNaN(minValue) && pgRent >= minValue)) &&
        (maxRent === "" || (!Number.isNaN(maxValue) && pgRent <= maxValue));

      const facs = facilitiesFilter
        .split(",")
        .map((item) => item.trim().toLowerCase())
        .filter(Boolean);
      const pgFacs = getFacilityList(pg).map((item) => item.toLowerCase());
      const matchesFacilities =
        facs.length === 0 || facs.some((facility) => pgFacs.includes(facility));

      return matchesSearch && matchesLocation && matchesRent && matchesFacilities;
    });
  }, [facilitiesFilter, locationFilter, maxRent, minRent, pgs, searchQuery]);

  const stats = useMemo(() => {
    const lowestRent = filteredPgs.length
      ? Math.min(...filteredPgs.map((pg) => Number(pg.rent) || 0))
      : 0;
    const highestRated = filteredPgs.length
      ? Math.max(...filteredPgs.map((pg) => Number(getListingReviewSummary(pg).averageRating || 0)))
      : 0;
    const totalRooms = filteredPgs.reduce(
      (sum, pg) => sum + (Number(pg.availableRooms) || 0),
      0
    );

    return [
      { label: "Results", value: `${filteredPgs.length}` },
      { label: "Starting rent", value: filteredPgs.length ? formatCurrency(lowestRent) : "N/A" },
      { label: "Top rating", value: filteredPgs.length ? `${highestRated.toFixed(1)} / 5` : "N/A" },
      { label: "Open rooms", value: `${totalRooms}` },
    ];
  }, [filteredPgs, reviewRefreshKey]);

  const clearFilters = () => {
    setSearchQuery("");
    setLocationFilter("");
    setMinRent("");
    setMaxRent("");
    setFacilitiesFilter("");
    setBudget("");
    setShowDetails(false);
  };

  return (
    <div className="relative isolate bg-slate-50 px-3 py-4 text-slate-900 sm:px-4 lg:px-6 lg:py-6">
      <div className="absolute inset-x-0 top-0 -z-10 h-[22rem] bg-[radial-gradient(circle_at_top,_rgba(99,102,241,0.18),_transparent_38%),radial-gradient(circle_at_top_right,_rgba(236,72,153,0.14),_transparent_32%),linear-gradient(to_bottom,_#ffffff,_#f8fafc)]" />

      <div className="mx-auto max-w-7xl rounded-[1.75rem] bg-white shadow-xl shadow-slate-200">
        <div className="border-b border-slate-100 bg-gradient-to-r from-slate-900 via-indigo-950 to-indigo-700 px-5 py-5 text-white sm:px-6 lg:px-8 lg:py-6">
          <div className="flex flex-col gap-5 xl:flex-row xl:items-end xl:justify-between">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.35em] text-indigo-200">Browse PGs</p>
              <h1 className="mt-3 text-2xl font-bold leading-tight sm:text-3xl">Find a stay that matches your budget and routine</h1>
              <p className="mt-2 text-sm leading-6 text-slate-200">
                Search verified PG listings, compare monthly rent, and go straight to booking without extra empty space in the layout.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 xl:min-w-[24rem]">
              {stats.map((stat) => (
                <div key={stat.label} className="rounded-2xl border border-white/10 bg-white/10 px-4 py-3 backdrop-blur-sm">
                  <p className="text-[11px] uppercase tracking-[0.22em] text-indigo-200">{stat.label}</p>
                  <p className="mt-1 text-lg font-semibold text-white">{stat.value}</p>
                </div>
                      ))}
            </div>
          </div>
        </div>

        <section className="px-5 py-5 sm:px-6 lg:px-8 lg:py-6">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h2 className="text-xl font-bold text-slate-900">Choose your next PG</h2>
              <p className="mt-1 text-sm text-slate-600">
                Filter by city, rent, and facilities to get to the right option faster.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => setShowDetails((value) => !value)}
                className="rounded-2xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700"
              >
                {showDetails ? "Hide summary" : "Show summary"}
              </button>
              <button
                type="button"
                onClick={clearFilters}
                className="rounded-2xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-600"
              >
                Clear Filters
              </button>
            </div>
          </div>

          <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            <input
              className={inputClassName}
              placeholder="Search by name, location, or address"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />

            <select
              className={inputClassName}
              value={locationFilter}
              onChange={(e) => setLocationFilter(e.target.value)}
            >
              <option value="">All Locations</option>
              <option value="ahmedabad">Ahmedabad</option>
              <option value="surat">Surat</option>
              <option value="rajkot">Rajkot</option>
            </select>

            <select
              className={inputClassName}
              value={budget}
              onChange={(e) => {
                const value = e.target.value;
                setBudget(value);
                const range = budgetRanges[value] || budgetRanges[""];
                setMinRent(range.min);
                setMaxRent(range.max);
              }}
            >
              <option value="">Budget</option>
              <option value="INR 5k-10k">INR 5k - 10k</option>
              <option value="INR 10k-20k">INR 10k - 20k</option>
              <option value="INR 20k-30k">INR 20k - 30k</option>
              <option value="Above INR 30k">Above INR 30k</option>
            </select>

            <input
              className={inputClassName}
              type="number"
              placeholder="Minimum rent"
              value={minRent}
              onChange={(e) => setMinRent(e.target.value)}
            />

            <input
              className={inputClassName}
              type="number"
              placeholder="Maximum rent"
              value={maxRent}
              onChange={(e) => setMaxRent(e.target.value)}
            />

            <select
              className={inputClassName}
              value={facilitiesFilter}
              onChange={(e) => setFacilitiesFilter(e.target.value)}
            >
              <option value="">All Facilities</option>
              <option value="wifi">WiFi</option>
              <option value="ac">AC</option>
              <option value="food">Food</option>
              <option value="laundry">Laundry</option>
              <option value="tv">TV</option>
              <option value="security">Security</option>
            </select>
          </div>

          {showDetails && (
            <div className="mt-5 rounded-3xl border border-indigo-100 bg-indigo-50/70 p-5 text-sm text-slate-700">
              <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                <p><span className="font-semibold text-slate-900">Search:</span> {searchQuery || "All"}</p>
                <p><span className="font-semibold text-slate-900">Location:</span> {locationFilter || "All"}</p>
                <p><span className="font-semibold text-slate-900">Budget:</span> {budget || "Any"}</p>
                <p><span className="font-semibold text-slate-900">Minimum rent:</span> {minRent || "None"}</p>
                <p><span className="font-semibold text-slate-900">Maximum rent:</span> {maxRent || "None"}</p>
                <p><span className="font-semibold text-slate-900">Facilities:</span> {facilitiesFilter || "All"}</p>
              </div>
            </div>
          )}

          <div className="mt-5 flex items-center justify-between">
            <p className="text-sm text-slate-600">
              Showing <span className="font-semibold text-slate-900">{filteredPgs.length}</span> of {pgs.length} PGs
            </p>
          </div>

          <div className="mt-5 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {filteredPgs.map((pg) => {
              const reviewSummary = getListingReviewSummary(pg);
              const isSaved = savedPgIds.includes(String(pg._id));
              const bookingDatesForPg = bookingDates[String(pg._id)] || {
                checkIn: getOffsetInputDate(0),
                checkOut: getOffsetInputDate(1),
              };
              const minCheckoutDate = bookingDatesForPg.checkIn || getOffsetInputDate(0);
              return (
              <article
                key={pg._id}
                className="overflow-hidden rounded-[1.5rem] border border-slate-100 bg-white shadow-md shadow-slate-100 transition hover:-translate-y-1 hover:shadow-xl hover:shadow-slate-200"
              >
                <button
                  type="button"
                  onClick={() => openDetails(pg)}
                  className="aspect-[4/3] w-full overflow-hidden bg-slate-100 text-left"
                >
                  <img
                    src={getListingImage(pg)}
                    alt={pg.name}
                    className="h-full w-full object-cover transition duration-500 hover:scale-105"
                  />
                </button>

                <div className="p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <button type="button" onClick={() => openDetails(pg)} className="text-left text-lg font-semibold text-slate-900 transition hover:text-indigo-700">{pg.name}</button>
                      <p className="mt-1 text-sm text-slate-500">{pg.location}</p>
                    </div>
                    <span className="rounded-full bg-amber-50 px-3 py-1 text-sm font-semibold text-amber-700">
                      {Number(reviewSummary.averageRating || 0).toFixed(1)} / 5
                    </span>
                  </div>

                  <div className="mt-4 rounded-2xl border border-slate-100 bg-slate-50 p-4 text-sm text-slate-600">
                    <div className="grid gap-3 sm:grid-cols-2">
                      <p>
                        <span className="block text-xs uppercase tracking-[0.2em] text-slate-400">Address</span>
                        <span className="mt-1 block font-semibold text-slate-900">{pg.address || "Address not available"}</span>
                      </p>
                      <p>
                        <span className="block text-xs uppercase tracking-[0.2em] text-slate-400">Rating</span>
                        <span className="mt-1 block font-semibold text-slate-900">{Number(reviewSummary.averageRating || 0).toFixed(1)} / 5</span>
                      </p>
                    </div>
                    <p className="mt-4 leading-6 text-slate-600">{getListingDescription(pg)}</p>
                  </div>

                  <div className="mt-4 flex flex-wrap gap-2">
                    {(getFacilityList(pg).length ? getFacilityList(pg) : ["No facilities listed"])
                      .map((facility) => (
                        <span
                          key={`${pg._id}-${facility}`}
                          className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700"
                        >
                          {facility}
                        </span>
                      ))}
                  </div>

                  <div className="mt-5 grid grid-cols-2 gap-3 rounded-2xl bg-slate-50 p-4 text-sm text-slate-600">
                    <p>
                      <span className="block text-xs uppercase tracking-[0.2em] text-slate-400">Room type</span>
                      <span className="mt-1 block font-semibold text-slate-900">{pg.roomType || "N/A"}</span>
                    </p>
                    <p>
                      <span className="block text-xs uppercase tracking-[0.2em] text-slate-400">Occupancy</span>
                      <span className="mt-1 block font-semibold text-slate-900">{pg.occupancy || "N/A"}</span>
                    </p>
                    <p>
                      <span className="block text-xs uppercase tracking-[0.2em] text-slate-400">Available rooms</span>
                      <span className="mt-1 block font-semibold text-slate-900">{pg.availableRooms ?? "N/A"}</span>
                    </p>
                    <p>
                      <span className="block text-xs uppercase tracking-[0.2em] text-slate-400">Monthly rent</span>
                      <span className="mt-1 block font-semibold text-indigo-700">{formatCurrency(pg.rent)}</span>
                    </p>
                  </div>

                  <div className="mt-4 rounded-2xl border border-slate-100 bg-slate-50 p-4 text-sm text-slate-600">
                    <p>
                      <span className="block text-xs uppercase tracking-[0.2em] text-slate-400">Availability status</span>
                      <span className="mt-1 block font-semibold text-slate-900">
                        {Number(pg.availableRooms || 0) > 0 ? `${pg.availableRooms} room${Number(pg.availableRooms) === 1 ? "" : "s"} open` : "Currently full"}
                      </span>
                    </p>

                    <div className="mt-4 grid gap-3 sm:grid-cols-2">
                      <label className="block">
                        <span className="block text-xs uppercase tracking-[0.2em] text-slate-400">Check in</span>
                        <input
                          type="date"
                          value={toInputDate(bookingDatesForPg.checkIn)}
                          min={getOffsetInputDate(0)}
                          onChange={(event) => updateBookingDate(pg._id, "checkIn", event.target.value)}
                          className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-medium text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
                        />
                      </label>

                      <label className="block">
                        <span className="block text-xs uppercase tracking-[0.2em] text-slate-400">Check out</span>
                        <input
                          type="date"
                          value={toInputDate(bookingDatesForPg.checkOut)}
                          min={minCheckoutDate}
                          onChange={(event) => updateBookingDate(pg._id, "checkOut", event.target.value)}
                          className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-medium text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
                        />
                      </label>
                    </div>
                  </div>

                  <div className="mt-5 grid grid-cols-3 gap-3">
                    <button
                      type="button"
                      onClick={() => openDetails(pg)}
                      className="rounded-2xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700 transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700"
                    >
                      View Details
                    </button>
                    <button
                      type="button"
                      onClick={() => handleToggleSavedPg(pg)}
                      className={`rounded-2xl px-4 py-3 text-sm font-semibold transition ${isSaved ? "bg-rose-50 text-rose-700 hover:bg-rose-100" : "border border-slate-200 text-slate-700 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"}`}
                    >
                      {isSaved ? "Saved" : "Save"}
                    </button>
                    <button
                      type="button"
                      onClick={() => navigate("/user/booking", {
                        state: {
                          selectedPG: pg,
                          bookingRequestId: Date.now(),
                          checkInDate: toInputDate(bookingDatesForPg.checkIn),
                          checkOutDate: toInputDate(bookingDatesForPg.checkOut),
                        },
                      })}
                      className="rounded-2xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white transition hover:bg-indigo-600"
                    >
                      Book Now
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
          </div>

          {filteredPgs.length === 0 && (
            <div className="mt-8 rounded-3xl border border-dashed border-slate-200 bg-slate-50 p-8 text-center">
              <h3 className="text-lg font-semibold text-slate-900">No PGs found</h3>
              <p className="mt-2 text-sm text-slate-500">
                Try changing the location, budget, or facilities to broaden the results.
              </p>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default Browse;


















