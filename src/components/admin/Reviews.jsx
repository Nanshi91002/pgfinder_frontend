import React, { useEffect, useMemo, useState } from "react";
import { formatDate, getReviews, saveReviews } from "./landlordData";

const statusOptions = ["New", "In Review", "Resolved", "Hidden"];

const Reviews = () => {
  const [reviews, setReviewsState] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [replyDrafts, setReplyDrafts] = useState({});

  useEffect(() => {
    const loadReviews = () => {
      setReviewsState(getReviews());
    };

    loadReviews();
    window.addEventListener("storage", loadReviews);
    window.addEventListener("pgfinder:reviews-updated", loadReviews);
    window.addEventListener("focus", loadReviews);

    return () => {
      window.removeEventListener("storage", loadReviews);
      window.removeEventListener("pgfinder:reviews-updated", loadReviews);
      window.removeEventListener("focus", loadReviews);
    };
  }, []);

  const updateReview = (reviewId, patch) => {
    const nextReviews = reviews.map((review) =>
      review.id === reviewId ? { ...review, ...patch, updatedAt: new Date().toISOString() } : review
    );
    setReviewsState(nextReviews);
    saveReviews(nextReviews);
  };

  const handleSaveReply = (review) => {
    const nextReply = (replyDrafts[review.id] ?? review.ownerReply ?? "").trim();
    updateReview(review.id, { ownerReply: nextReply });
    setReplyDrafts((prev) => ({ ...prev, [review.id]: nextReply }));
  };

  const filteredReviews = useMemo(() => {
    return reviews.filter((review) => {
      const haystack = `${review.userName} ${review.userEmail} ${review.pgName} ${review.pgLocation} ${review.comment}`.toLowerCase();
      const matchesSearch = !search || haystack.includes(search.toLowerCase());
      const matchesStatus = !statusFilter || (review.status || "New") === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [reviews, search, statusFilter]);

  const stats = useMemo(() => {
    const average = reviews.length
      ? (reviews.reduce((sum, review) => sum + Number(review.rating || 0), 0) / reviews.length).toFixed(1)
      : "0.0";
    const responded = reviews.filter((review) => String(review.ownerReply || "").trim()).length;
    const unresolved = reviews.filter((review) => !review.status || review.status === "New" || review.status === "In Review").length;

    return [
      { label: "Total reviews", value: reviews.length },
      { label: "Average rating", value: `${average} / 5` },
      { label: "Responded", value: responded },
      { label: "Needs follow-up", value: unresolved },
    ];
  }, [reviews]);

  return (
    <div className="space-y-6">
      <section className="grid gap-6 xl:grid-cols-[1.05fr_0.95fr]">
        <div className="rounded-[1.75rem] border border-slate-100 bg-white p-6 shadow-lg shadow-slate-100 lg:p-7">
          <p className="text-sm font-semibold uppercase tracking-[0.3em] text-indigo-600">Reviews</p>
          <h2 className="mt-3 text-2xl font-bold text-slate-900">See user reviews and respond when you want to</h2>
          <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-600">
            Landlords can read every review submitted by users and optionally save a response for any review that needs a follow-up.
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
          <p className="text-sm font-semibold uppercase tracking-[0.3em] text-indigo-200">Landlord actions</p>
          <h3 className="mt-3 text-2xl font-bold leading-tight">Reading reviews is required, replying is optional</h3>
          <div className="mt-6 space-y-3 text-sm leading-6 text-slate-100">
            <div className="rounded-2xl border border-white/10 bg-white/10 p-4">Open the review list anytime to see feedback from users for each property.</div>
            <div className="rounded-2xl border border-white/10 bg-white/10 p-4">Type a response only when you want to acknowledge feedback or clarify an issue.</div>
            <div className="rounded-2xl border border-white/10 bg-white/10 p-4">Leave the reply box empty if you do not want to respond yet.</div>
          </div>
        </div>
      </section>

      <section className="rounded-[1.75rem] border border-slate-100 bg-white p-6 shadow-lg shadow-slate-100 lg:p-7">
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          <input
            className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
            placeholder="Search guest, property, location, or comment"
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
            Showing <span className="font-semibold text-slate-900">{filteredReviews.length}</span> of {reviews.length} reviews
          </div>
        </div>
      </section>

      {filteredReviews.length > 0 ? (
        <section className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {filteredReviews.map((review) => (
            <article
              key={review.id}
              className="rounded-[1.75rem] border border-slate-100 bg-white p-6 shadow-lg shadow-slate-100 transition hover:-translate-y-1 hover:shadow-2xl hover:shadow-slate-200"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold uppercase tracking-[0.25em] text-indigo-600">User review</p>
                  <h3 className="mt-3 text-lg font-semibold text-slate-900">{review.pgName || "PG booking"}</h3>
                  <p className="mt-2 text-sm text-slate-500">{review.userName || "User"}</p>
                </div>
                <span className="rounded-full bg-amber-50 px-3 py-1 text-sm font-semibold text-amber-700">{review.rating} / 5</span>
              </div>

              <div className="mt-5 grid gap-3 rounded-2xl bg-slate-50 p-4 text-sm text-slate-600">
                <p><span className="font-semibold text-slate-900">Email:</span> {review.userEmail || "N/A"}</p>
                <p><span className="font-semibold text-slate-900">Location:</span> {review.pgLocation || "N/A"}</p>
                <p><span className="font-semibold text-slate-900">Booked:</span> {formatDate(review.bookingDate)}</p>
                <p><span className="font-semibold text-slate-900">Submitted:</span> {formatDate(review.createdAt)}</p>
                <p><span className="font-semibold text-slate-900">Status:</span> {review.status || "New"}</p>
              </div>

              <div className="mt-5 rounded-2xl border border-slate-100 bg-white p-4 text-sm leading-6 text-slate-600">
                {review.comment}
              </div>

              <div className="mt-5 flex flex-wrap gap-2">
                {statusOptions.map((status) => (
                  <button
                    key={`${review.id}-${status}`}
                    type="button"
                    onClick={() => updateReview(review.id, { status })}
                    className={`rounded-2xl px-3 py-2 text-xs font-semibold transition ${
                      (review.status || "New") === status
                        ? "bg-slate-900 text-white"
                        : "border border-slate-200 text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    {status}
                  </button>
                ))}
              </div>

              <div className="mt-5 space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-sm font-semibold text-slate-900">Optional landlord response</p>
                  {String(review.ownerReply || "").trim() ? (
                    <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">Response saved</span>
                  ) : (
                    <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">Optional</span>
                  )}
                </div>
                <textarea
                  rows={3}
                  placeholder="Write a response if you want to reply to this review"
                  className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
                  value={replyDrafts[review.id] ?? review.ownerReply ?? ""}
                  onChange={(e) => setReplyDrafts((prev) => ({ ...prev, [review.id]: e.target.value }))}
                />
                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => handleSaveReply(review)}
                    className="rounded-2xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-600"
                  >
                    Save Response
                  </button>
                  {String(review.ownerReply || replyDrafts[review.id] || "").trim() ? (
                    <button
                      type="button"
                      onClick={() => {
                        setReplyDrafts((prev) => ({ ...prev, [review.id]: "" }));
                        updateReview(review.id, { ownerReply: "" });
                      }}
                      className="rounded-2xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                    >
                      Clear Response
                    </button>
                  ) : null}
                </div>
              </div>

              {String(review.ownerReply || "").trim() ? (
                <div className="mt-4 rounded-2xl bg-indigo-50 p-4 text-sm text-slate-700">
                  <p className="font-semibold text-slate-900">Landlord response</p>
                  <p className="mt-2 leading-6">{review.ownerReply}</p>
                </div>
              ) : null}
            </article>
          ))}
        </section>
      ) : (
        <div className="rounded-[1.75rem] border border-dashed border-slate-200 bg-slate-50 p-10 text-center">
          <h3 className="text-xl font-semibold text-slate-900">No reviews found</h3>
          <p className="mt-2 text-sm text-slate-500">Reviews will appear here after guests submit feedback from the booking page.</p>
        </div>
      )}
    </div>
  );
};

export default Reviews;
