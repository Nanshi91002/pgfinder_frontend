import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import {
  createLocalId,
  formatCurrency,
  formatDate,
  getFacilityList,
  getLandlordListings,
  getListingDescription,
  getListingImage,
  getListingReviews,
  getListingReviewSummary,
  normalizeListing,
  saveLandlordListings,
} from "./landlordData";

const emptyForm = {
  name: "",
  location: "",
  address: "",
  facilities: "",
  roomType: "Single Premium",
  occupancy: "Single",
  availableRooms: "",
  totalRooms: "",
  rent: "",
  image: "",
  rating: "0",
  status: "Active",
  genderPreference: "Any",
  contactNumber: "",
  description: "",
  featured: false,
};

const inputClassName =
  "w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100";

const imageFallback = "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=1200&q=80";

const ManagePg = () => {
  const [listings, setListings] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [locationFilter, setLocationFilter] = useState("");

  useEffect(() => {
    const storedListings = getLandlordListings();
    setListings(storedListings);

    axios
      .get("/pg/pg")
      .then((response) => {
        const apiItems = Array.isArray(response.data?.data)
          ? response.data.data
          : Array.isArray(response.data)
            ? response.data
            : [];

        if (apiItems.length > 0) {
          const mergedMap = new Map(storedListings.map((item) => [item._id, normalizeListing(item)]));
          apiItems.forEach((item, index) => {
            const normalized = normalizeListing(item, index);
            if (!mergedMap.has(normalized._id)) {
              mergedMap.set(normalized._id, normalized);
            }
          });
          const merged = Array.from(mergedMap.values());
          saveLandlordListings(merged);
          setListings(merged);
        }
      })
      .catch(() => {
        // Local landlord storage is the fallback source of truth.
      });
  }, []);

  const updateField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    if (!form.name.trim() || !form.location.trim() || !form.rent || !form.totalRooms || !form.contactNumber.trim()) {
      return;
    }

    const nextListing = normalizeListing({
      ...form,
      _id: editingId || createLocalId("listing"),
      rent: Number(form.rent),
      totalRooms: Number(form.totalRooms),
      availableRooms: Number(form.availableRooms || form.totalRooms),
      updatedAt: new Date().toISOString(),
      rating: Number(form.rating || 0),
    });

    const nextListings = editingId
      ? listings.map((item) => (item._id === editingId ? nextListing : item))
      : [nextListing, ...listings];

    saveLandlordListings(nextListings);
    setListings(nextListings);
    resetForm();
  };

  const handleEdit = (listing) => {
    setEditingId(listing._id);
    setForm({
      name: listing.name,
      location: listing.location,
      address: listing.address,
      facilities: listing.facilities,
      roomType: listing.roomType,
      occupancy: listing.occupancy,
      availableRooms: String(listing.availableRooms),
      totalRooms: String(listing.totalRooms),
      rent: String(listing.rent),
      image: listing.image,
      rating: String(listing.rating ?? 0),
      status: listing.status,
      genderPreference: listing.genderPreference,
      contactNumber: listing.contactNumber || "",
      description: listing.description,
      featured: Boolean(listing.featured),
    });
  };

  const handleDelete = (listingId) => {
    const nextListings = listings.filter((item) => item._id !== listingId);
    saveLandlordListings(nextListings);
    setListings(nextListings);
    if (editingId === listingId) {
      resetForm();
    }
  };

  const toggleFeatured = (listingId) => {
    const nextListings = listings.map((item) =>
      item._id === listingId ? { ...item, featured: !item.featured, updatedAt: new Date().toISOString() } : item
    );
    saveLandlordListings(nextListings);
    setListings(nextListings);
  };

  const filteredListings = useMemo(() => {
    return listings.filter((listing) => {
      const matchesSearch =
        !search ||
        [listing.name, listing.location, listing.address, listing.contactNumber]
          .filter(Boolean)
          .some((value) => value.toLowerCase().includes(search.toLowerCase()));
      const matchesStatus = !statusFilter || listing.status === statusFilter;
      const matchesLocation = !locationFilter || listing.location.toLowerCase().includes(locationFilter.toLowerCase());
      return matchesSearch && matchesStatus && matchesLocation;
    });
  }, [listings, locationFilter, search, statusFilter]);

  const stats = useMemo(() => {
    const totalRooms = listings.reduce((sum, item) => sum + Number(item.totalRooms || 0), 0);
    const availableRooms = listings.reduce((sum, item) => sum + Number(item.availableRooms || 0), 0);
    const featured = listings.filter((item) => item.featured).length;
    const revenuePotential = listings.reduce((sum, item) => sum + Number(item.rent || 0) * Number(item.totalRooms || 0), 0);

    return [
      { label: "Total properties", value: listings.length },
      { label: "Rooms available", value: `${availableRooms} / ${totalRooms || 0}` },
      { label: "Featured", value: featured },
      { label: "Revenue potential", value: formatCurrency(revenuePotential) },
    ];
  }, [listings]);

  return (
    <div className="space-y-6">
      <section className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
        <div className="rounded-[1.75rem] border border-slate-100 bg-white p-6 shadow-lg shadow-slate-100 lg:p-7">
          <p className="text-sm font-semibold uppercase tracking-[0.3em] text-indigo-600">Properties</p>
          <h2 className="mt-3 text-2xl font-bold text-slate-900">Create and manage your PG inventory</h2>
          <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-600">
            Add new listings, update room availability, control visibility, and keep pricing details current for every property you manage.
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
          <p className="text-sm font-semibold uppercase tracking-[0.3em] text-indigo-200">Listing checklist</p>
          <h3 className="mt-3 text-2xl font-bold leading-tight">Keep every property booking-ready</h3>
          <div className="mt-6 space-y-3 text-sm leading-6 text-slate-100">
            <div className="rounded-2xl border border-white/10 bg-white/10 p-4">Use clear facilities and room types so guests know exactly what is included.</div>
            <div className="rounded-2xl border border-white/10 bg-white/10 p-4">Update available rooms often to keep occupancy and booking demand accurate.</div>
            <div className="rounded-2xl border border-white/10 bg-white/10 p-4">Feature your best property to make it stand out in the landlord portfolio.</div>
          </div>
        </div>
      </section>

      <section className="rounded-[1.75rem] border border-slate-100 bg-white p-6 shadow-lg shadow-slate-100 lg:p-7">
        <div className="flex flex-col gap-2">
          <h3 className="text-xl font-bold text-slate-900">{editingId ? "Edit property" : "Add a new property"}</h3>
          <p className="text-sm text-slate-600">Landlord listings save locally in the dashboard so the workflow stays usable even without a full backend CRUD flow.</p>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            <input placeholder="PG Name" className={inputClassName} value={form.name} onChange={(e) => updateField("name", e.target.value)} />
            <input placeholder="City / Location" className={inputClassName} value={form.location} onChange={(e) => updateField("location", e.target.value)} />
            <input placeholder="Monthly rent" type="number" className={inputClassName} value={form.rent} onChange={(e) => updateField("rent", e.target.value)} />
            <input placeholder="Image URL" className={inputClassName} value={form.image} onChange={(e) => updateField("image", e.target.value)} />
          </div>

          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            <input placeholder="Address" className={inputClassName} value={form.address} onChange={(e) => updateField("address", e.target.value)} />
            <input placeholder="Facilities, comma separated" className={inputClassName} value={form.facilities} onChange={(e) => updateField("facilities", e.target.value)} />
            <input placeholder="Landlord contact number" className={inputClassName} value={form.contactNumber} onChange={(e) => updateField("contactNumber", e.target.value)} />
            <input placeholder="Total rooms" type="number" className={inputClassName} value={form.totalRooms} onChange={(e) => updateField("totalRooms", e.target.value)} />
          </div>

          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
            <input placeholder="Available rooms" type="number" className={inputClassName} value={form.availableRooms} onChange={(e) => updateField("availableRooms", e.target.value)} />
            <input placeholder="Rating (0 to 5)" type="number" min="0" max="5" step="0.1" className={inputClassName} value={form.rating} onChange={(e) => updateField("rating", e.target.value)} />
            <select className={inputClassName} value={form.roomType} onChange={(e) => updateField("roomType", e.target.value)}>
              <option>Single Premium</option>
              <option>Single AC</option>
              <option>Double Sharing</option>
              <option>Triple</option>
            </select>
            <select className={inputClassName} value={form.occupancy} onChange={(e) => updateField("occupancy", e.target.value)}>
              <option>Single</option>
              <option>Double</option>
              <option>Triple</option>
              <option>Any</option>
            </select>
            <select className={inputClassName} value={form.genderPreference} onChange={(e) => updateField("genderPreference", e.target.value)}>
              <option>Any</option>
              <option>Male</option>
              <option>Female</option>
            </select>
          </div>

          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            <select className={inputClassName} value={form.status} onChange={(e) => updateField("status", e.target.value)}>
              <option>Active</option>
              <option>Maintenance</option>
              <option>Draft</option>
            </select>
          </div>

          <textarea
            rows={4}
            placeholder="Short description"
            className={inputClassName}
            value={form.description}
            onChange={(e) => updateField("description", e.target.value)}
          />

          <label className="flex items-center gap-3 text-sm text-slate-700">
            <input type="checkbox" checked={form.featured} onChange={(e) => updateField("featured", e.target.checked)} />
            Mark as featured property
          </label>

          <div className="flex flex-wrap gap-3">
            <button type="submit" className="rounded-2xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-600">
              {editingId ? "Save Changes" : "Add Property"}
            </button>
            {editingId ? (
              <button type="button" onClick={resetForm} className="rounded-2xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50">
                Cancel Edit
              </button>
            ) : null}
          </div>
        </form>
      </section>

      <section className="rounded-[1.75rem] border border-slate-100 bg-white p-6 shadow-lg shadow-slate-100 lg:p-7">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h3 className="text-xl font-bold text-slate-900">Portfolio list</h3>
            <p className="mt-1 text-sm text-slate-600">Search by property, city, address, or contact number and filter down to the listings you need to update next.</p>
          </div>

          <div className="grid gap-3 md:grid-cols-3 lg:min-w-[42rem]">
            <input className={inputClassName} placeholder="Search property" value={search} onChange={(e) => setSearch(e.target.value)} />
            <select className={inputClassName} value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
              <option value="">All statuses</option>
              <option value="Active">Active</option>
              <option value="Maintenance">Maintenance</option>
              <option value="Draft">Draft</option>
            </select>
            <input className={inputClassName} placeholder="Filter by city" value={locationFilter} onChange={(e) => setLocationFilter(e.target.value)} />
          </div>
        </div>
      </section>

      <section className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        {filteredListings.map((listing) => {
          const reviewSummary = getListingReviewSummary(listing);
          const recentReviews = getListingReviews(listing).slice(0, 2);

          return (
            <article
              key={listing._id}
              className="overflow-hidden rounded-[1.75rem] border border-slate-100 bg-white shadow-lg shadow-slate-100 transition hover:-translate-y-1 hover:shadow-2xl hover:shadow-slate-200"
            >
              <div className="aspect-[4/3] w-full overflow-hidden bg-slate-100">
                <img
                  src={getListingImage(listing)}
                  alt={listing.name}
                  className="h-full w-full object-cover"
                  onError={(event) => {
                    event.currentTarget.onerror = null;
                    event.currentTarget.src = imageFallback;
                  }}
                />
              </div>

              <div className="p-6">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold uppercase tracking-[0.25em] text-indigo-600">{listing.featured ? "Featured property" : "Property"}</p>
                    <h3 className="mt-2 text-xl font-bold text-slate-900">{listing.name}</h3>
                    <p className="mt-1 text-sm text-slate-500">{listing.location} - {listing.genderPreference}</p>
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <span className="rounded-full bg-slate-100 px-3 py-1 text-sm font-semibold text-slate-700">{listing.status}</span>
                    <span className="rounded-full bg-amber-50 px-3 py-1 text-sm font-semibold text-amber-700">{Number(reviewSummary.averageRating || 0).toFixed(1)} / 5</span>
                  </div>
                </div>

                <p className="mt-4 text-sm leading-6 text-slate-600">{getListingDescription(listing)}</p>
                <p className="mt-3 text-sm text-slate-500">{reviewSummary.reviewCount} review{reviewSummary.reviewCount === 1 ? "" : "s"}</p>

                <div className="mt-4 rounded-3xl border border-slate-100 bg-slate-50 p-4">
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">Recent reviews</p>
                    <span className="text-xs font-medium text-slate-500">
                      {reviewSummary.reviewCount ? `${reviewSummary.reviewCount} total` : "No guest reviews yet"}
                    </span>
                  </div>

                  {recentReviews.length ? (
                    <div className="mt-3 space-y-3">
                      {recentReviews.map((review) => (
                        <div key={review.id} className="rounded-2xl bg-white p-3 text-sm text-slate-600 shadow-sm shadow-slate-100">
                          <div className="flex items-start justify-between gap-3">
                            <div>
                              <p className="font-semibold text-slate-900">{review.userName || "Guest"}</p>
                              <p className="mt-1 text-xs text-slate-500">{formatDate(review.createdAt)}</p>
                            </div>
                            <span className="rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700">
                              {Number(review.rating || 0).toFixed(1)} / 5
                            </span>
                          </div>

                          <p className="mt-3 leading-6 text-slate-600">{review.comment}</p>

                          {String(review.ownerReply || "").trim() ? (
                            <div className="mt-3 rounded-2xl bg-slate-50 px-3 py-2 text-xs leading-5 text-slate-600">
                              <span className="font-semibold text-slate-900">Reply:</span> {review.ownerReply}
                            </div>
                          ) : null}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="mt-3 text-sm leading-6 text-slate-500">
                      Reviews from guest bookings will appear here once someone submits feedback.
                    </p>
                  )}
                </div>

                <div className="mt-4 flex flex-wrap gap-2">
                  {getFacilityList(listing).slice(0, 5).map((facility) => (
                    <span key={`${listing._id}-${facility}`} className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700">
                      {facility}
                    </span>
                  ))}
                </div>

                <div className="mt-5 grid gap-3 rounded-3xl bg-slate-50 p-4 text-sm text-slate-600">
                  <p><span className="font-semibold text-slate-900">Rent:</span> {formatCurrency(listing.rent)}</p>
                  <p><span className="font-semibold text-slate-900">Rooms:</span> {listing.availableRooms} available of {listing.totalRooms}</p>
                  <p><span className="font-semibold text-slate-900">Address:</span> {listing.address}</p>
                  <p><span className="font-semibold text-slate-900">Contact:</span> {listing.contactNumber || "Not provided"}</p>
                  <p><span className="font-semibold text-slate-900">Updated:</span> {formatDate(listing.updatedAt)}</p>
                </div>

                <div className="mt-5 flex flex-wrap gap-3">
                  <button type="button" onClick={() => handleEdit(listing)} className="rounded-2xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-600">
                    Edit
                  </button>
                  <button type="button" onClick={() => toggleFeatured(listing._id)} className="rounded-2xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50">
                    {listing.featured ? "Unfeature" : "Feature"}
                  </button>
                  <button type="button" onClick={() => handleDelete(listing._id)} className="rounded-2xl border border-red-200 px-4 py-2 text-sm font-semibold text-red-600 transition hover:bg-red-50">
                    Delete
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </section>

      {filteredListings.length === 0 ? (
        <div className="rounded-[1.75rem] border border-dashed border-slate-200 bg-slate-50 p-10 text-center">
          <h3 className="text-xl font-semibold text-slate-900">No properties found</h3>
          <p className="mt-2 text-sm text-slate-500">Adjust the filters or create a new listing to populate your landlord portfolio.</p>
        </div>
      ) : null}
    </div>
  );
};

export default ManagePg;

