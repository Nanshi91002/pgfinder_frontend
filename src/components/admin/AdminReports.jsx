import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import {
  bookingsUpdatedEvent,
  enrichBooking,
  formatCurrency,
  formatDate,
  getBookingStatusMap,
  getLocalBookings,
  getOverviewMetrics,
  getReviews,
  landlordListingsUpdatedEvent,
} from "./landlordData";
import {
  fetchPlatformMembers,
  getAdminListingsCatalog,
  platformMembersUpdatedEvent,
} from "./adminPlatformData";

const reviewsUpdatedEvent = "pgfinder:reviews-updated";

const reportOptions = [
  {
    id: "platform-summary",
    label: "Platform Summary",
    description: "High-level platform health across members, listings, bookings, and reviews.",
  },
  {
    id: "booking-status",
    label: "Booking Status",
    description: "Operational booking pipeline with user, listing, amount, and status detail.",
  },
  {
    id: "revenue-breakdown",
    label: "Revenue Breakdown",
    description: "Approved and confirmed booking value grouped for finance review.",
  },
  {
    id: "moderation-watch",
    label: "Moderation Watch",
    description: "Listings and reviews that may need admin attention.",
  },
  {
    id: "member-directory",
    label: "Member Directory",
    description: "Admin, landlord, and user account directory with status insights.",
  },
];

const escapeCsvValue = (value) => `"${String(value ?? "").replace(/"/g, '""')}"`;

const downloadFile = (content, filename, mimeType) => {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
};

const rowsToCsv = (rows) => {
  if (!rows.length) {
    return "No data available";
  }

  const headers = Object.keys(rows[0]);
  const lines = [
    headers.map(escapeCsvValue).join(","),
    ...rows.map((row) => headers.map((header) => escapeCsvValue(row[header])).join(",")),
  ];

  return lines.join("\n");
};

const openPrintPreview = (title, summary, rows) => {
  const printWindow = window.open("", "_blank", "width=1080,height=760");
  if (!printWindow) {
    return;
  }

  const summaryMarkup = summary
    .map(
      (item) => `
        <div class="metric">
          <p class="label">${item.label}</p>
          <p class="value">${item.value}</p>
          <p class="note">${item.note}</p>
        </div>
      `
    )
    .join("");

  const headers = rows.length ? Object.keys(rows[0]) : [];
  const tableMarkup = rows.length
    ? `
      <table>
        <thead>
          <tr>${headers.map((header) => `<th>${header}</th>`).join("")}</tr>
        </thead>
        <tbody>
          ${rows
            .map(
              (row) => `
                <tr>${headers.map((header) => `<td>${row[header] ?? ""}</td>`).join("")}</tr>
              `
            )
            .join("")}
        </tbody>
      </table>
    `
    : '<p class="empty">No data available for this report.</p>';

  printWindow.document.write(`
    <html>
      <head>
        <title>${title}</title>
        <style>
          body { font-family: Arial, sans-serif; margin: 32px; color: #0f172a; }
          h1 { margin: 0 0 8px; font-size: 28px; }
          .meta { margin: 0 0 24px; color: #475569; }
          .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 16px; margin-bottom: 28px; }
          .metric { border: 1px solid #cbd5e1; border-radius: 18px; padding: 16px; background: #f8fafc; }
          .label { margin: 0; font-size: 12px; text-transform: uppercase; letter-spacing: 0.12em; color: #0369a1; }
          .value { margin: 10px 0 6px; font-size: 24px; font-weight: 700; }
          .note { margin: 0; font-size: 13px; color: #475569; }
          table { width: 100%; border-collapse: collapse; }
          th, td { border: 1px solid #cbd5e1; padding: 10px; text-align: left; vertical-align: top; font-size: 13px; }
          th { background: #e2e8f0; }
          .empty { border: 1px dashed #cbd5e1; border-radius: 14px; padding: 18px; color: #475569; }
        </style>
      </head>
      <body>
        <h1>${title}</h1>
        <p class="meta">Generated on ${new Date().toLocaleString("en-GB")}</p>
        <section class="grid">${summaryMarkup}</section>
        ${tableMarkup}
      </body>
    </html>
  `);
  printWindow.document.close();
  printWindow.focus();
  printWindow.print();
};

const AdminReports = () => {
  const [selectedReport, setSelectedReport] = useState(reportOptions[0].id);
  const [generatedAt, setGeneratedAt] = useState(() => new Date().toISOString());
  const [listings, setListings] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [reviews, setReviewsState] = useState([]);
  const [members, setMembers] = useState([]);

  useEffect(() => {
    const syncLocal = async () => {
      setListings(getAdminListingsCatalog());
      setReviewsState(getReviews());
      setMembers(await fetchPlatformMembers());
    };

    const loadBookings = async () => {
      const listingMap = Object.fromEntries(getAdminListingsCatalog().map((item) => [item._id, item]));
      const statusMap = getBookingStatusMap();
      const localBookings = getLocalBookings();
      const merge = (apiBookings = []) =>
        setBookings(
          [...localBookings, ...apiBookings]
            .map((item) => enrichBooking(item, listingMap, statusMap))
            .sort((a, b) => new Date(b.bookingDate || 0) - new Date(a.bookingDate || 0))
        );

      try {
        const response = await axios.get("/booking/bookings");
        merge(Array.isArray(response.data?.data) ? response.data.data : []);
      } catch {
        merge();
      }
    };

    syncLocal();
    loadBookings();
    window.addEventListener(bookingsUpdatedEvent, loadBookings);
    window.addEventListener(landlordListingsUpdatedEvent, syncLocal);
    window.addEventListener(reviewsUpdatedEvent, syncLocal);
    window.addEventListener(platformMembersUpdatedEvent, syncLocal);
    window.addEventListener("focus", syncLocal);

    return () => {
      window.removeEventListener(bookingsUpdatedEvent, loadBookings);
      window.removeEventListener(landlordListingsUpdatedEvent, syncLocal);
      window.removeEventListener(reviewsUpdatedEvent, syncLocal);
      window.removeEventListener(platformMembersUpdatedEvent, syncLocal);
      window.removeEventListener("focus", syncLocal);
    };
  }, []);

  const reportPayload = useMemo(() => {
    const metrics = getOverviewMetrics(listings, bookings, reviews);
    const users = members.filter((member) => member.role === "user");
    const landlords = members.filter((member) => member.role === "owner");
    const admins = members.filter((member) => member.role === "admin");
    const pendingBookings = bookings.filter((booking) => booking.status === "Pending");
    const confirmedRevenue = bookings
      .filter((booking) => ["Approved", "Confirmed", "Completed"].includes(String(booking.status || "")))
      .reduce((sum, booking) => sum + Number(booking.amount || 0), 0);
    const blockedMembers = members.filter((member) => member.status === "Blocked");
    const pendingLandlords = landlords.filter((member) => member.status === "Pending");
    const flaggedListings = listings.filter((listing) => listing.moderationStatus !== "Approved");
    const flaggedReviews = reviews.filter((review) => Number(review.rating || 0) <= 2);

    if (selectedReport === "booking-status") {
      return {
        title: "Booking Status Report",
        summary: [
          { label: "Total bookings", value: bookings.length, note: "All bookings across local and API data." },
          { label: "Pending", value: pendingBookings.length, note: "Requests still waiting for action." },
          { label: "Approved", value: bookings.filter((item) => item.status === "Approved").length, note: "Approved booking requests." },
          { label: "Confirmed value", value: formatCurrency(confirmedRevenue), note: "Approved, confirmed, and completed booking value." },
        ],
        rows: bookings.map((booking) => ({
          "Booking ID": booking._id,
          "PG Name": booking.listing?.name || "Unknown PG",
          User: booking.userName,
          "User Email": booking.userEmail,
          Status: booking.status,
          Amount: Number(booking.amount || 0),
          "Payment Method": booking.paymentMethod,
          "Booking Date": formatDate(booking.bookingDate),
          Source: booking.bookingSource,
        })),
      };
    }

    if (selectedReport === "revenue-breakdown") {
      const paidBookings = bookings.filter((booking) =>
        ["Approved", "Confirmed", "Completed"].includes(String(booking.status || ""))
      );
      return {
        title: "Revenue Breakdown Report",
        summary: [
          { label: "Revenue", value: formatCurrency(confirmedRevenue), note: "Approved and confirmed booking value." },
          { label: "Paid bookings", value: paidBookings.length, note: "Bookings counted toward revenue." },
          { label: "Avg booking value", value: formatCurrency(paidBookings.length ? confirmedRevenue / paidBookings.length : 0), note: "Average of counted booking amounts." },
          { label: "Occupancy", value: `${metrics.occupancyRate}%`, note: "Derived from listing room availability." },
        ],
        rows: paidBookings.map((booking) => ({
          "Booking ID": booking._id,
          "PG Name": booking.listing?.name || "Unknown PG",
          Status: booking.status,
          Amount: Number(booking.amount || 0),
          "Booking Date": formatDate(booking.bookingDate),
          "Payment Method": booking.paymentMethod,
          "User Email": booking.userEmail,
        })),
      };
    }

    if (selectedReport === "moderation-watch") {
      return {
        title: "Moderation Watch Report",
        summary: [
          { label: "Flagged listings", value: flaggedListings.length, note: "Listings outside approved moderation status." },
          { label: "Low reviews", value: flaggedReviews.length, note: "Reviews rated 2 or below." },
          { label: "Blocked accounts", value: blockedMembers.length, note: "User or landlord accounts in blocked state." },
          { label: "Pending landlords", value: pendingLandlords.length, note: "Owner accounts waiting for approval." },
        ],
        rows: [
          ...flaggedListings.map((listing) => ({
            Type: "Listing",
            Name: listing.name,
            Status: listing.moderationStatus,
            Detail: `${listing.location} | ${listing.roomType}`,
            Owner: listing.ownerName || "N/A",
          })),
          ...flaggedReviews.map((review) => ({
            Type: "Review",
            Name: review.pgName || "PG review",
            Status: `${review.rating} / 5`,
            Detail: review.comment || "No comment",
            Owner: review.userName || "Guest user",
          })),
          ...blockedMembers.map((member) => ({
            Type: "Account",
            Name: member.name,
            Status: member.status,
            Detail: `${member.role} | ${member.email}`,
            Owner: member.city || "N/A",
          })),
        ],
      };
    }

    if (selectedReport === "member-directory") {
      return {
        title: "Member Directory Report",
        summary: [
          { label: "Users", value: users.length, note: "Registered end-user accounts." },
          { label: "Landlords", value: landlords.length, note: "Property owner accounts." },
          { label: "Admins", value: admins.length, note: "Platform admin accounts." },
          { label: "Blocked", value: blockedMembers.length, note: "Accounts currently blocked." },
        ],
        rows: members.map((member) => ({
          Name: member.name,
          Email: member.email,
          Phone: member.phone,
          Role: member.role,
          Status: member.status,
          City: member.city,
          "Joined At": formatDate(member.joinedAt),
          "Last Active": formatDate(member.lastActiveAt),
        })),
      };
    }

    return {
      title: "Platform Summary Report",
      summary: [
        { label: "Users", value: users.length, note: "Registered user accounts." },
        { label: "Landlords", value: landlords.length, note: `${pendingLandlords.length} waiting for approval.` },
        { label: "Listings", value: listings.length, note: `${flaggedListings.length} listings need review.` },
        { label: "Bookings", value: bookings.length, note: `${pendingBookings.length} pending booking requests.` },
        { label: "Revenue", value: formatCurrency(confirmedRevenue || metrics.monthlyRevenue), note: "Current confirmed booking value." },
        { label: "Reviews", value: reviews.length, note: `${metrics.reviewAverage} / 5 average rating.` },
      ],
      rows: [
        {
          Section: "Accounts",
          Metric: "Total users",
          Value: users.length,
          Insight: "Registered user accounts on the platform.",
        },
        {
          Section: "Accounts",
          Metric: "Total landlords",
          Value: landlords.length,
          Insight: `${pendingLandlords.length} landlord approvals are pending.`,
        },
        {
          Section: "Catalog",
          Metric: "PG listings",
          Value: listings.length,
          Insight: `${flaggedListings.length} listings are not yet approved.`,
        },
        {
          Section: "Bookings",
          Metric: "Pending bookings",
          Value: pendingBookings.length,
          Insight: "Bookings that may need admin attention.",
        },
        {
          Section: "Revenue",
          Metric: "Confirmed value",
          Value: formatCurrency(confirmedRevenue || metrics.monthlyRevenue),
          Insight: "Booking revenue from approved and confirmed stays.",
        },
        {
          Section: "Reviews",
          Metric: "Average rating",
          Value: metrics.reviewAverage,
          Insight: `${flaggedReviews.length} low-rated reviews may need moderation.`,
        },
      ],
    };
  }, [bookings, listings, members, reviews, selectedReport]);

  const handleGenerate = () => {
    setGeneratedAt(new Date().toISOString());
  };

  const handleDownloadCsv = () => {
    downloadFile(
      rowsToCsv(reportPayload.rows),
      `${reportPayload.title.toLowerCase().replace(/\s+/g, "-")}.csv`,
      "text/csv;charset=utf-8;"
    );
  };

  const handleDownloadJson = () => {
    downloadFile(
      JSON.stringify(
        {
          generatedAt,
          reportType: selectedReport,
          title: reportPayload.title,
          summary: reportPayload.summary,
          rows: reportPayload.rows,
        },
        null,
        2
      ),
      `${reportPayload.title.toLowerCase().replace(/\s+/g, "-")}.json`,
      "application/json;charset=utf-8;"
    );
  };

  const generatedDateLabel = new Date(generatedAt).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
  const generatedTimeLabel = new Date(generatedAt).toLocaleTimeString("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <div className="space-y-6">
      <section className="grid gap-6 xl:grid-cols-[1.05fr_0.95fr]">
        <div className="rounded-[1.75rem] border border-slate-100 bg-white p-6 shadow-lg shadow-slate-100 lg:p-7">
          <p className="text-sm font-semibold uppercase tracking-[0.3em] text-sky-600">Admin Reports</p>
          <h2 className="mt-3 text-2xl font-bold text-slate-900">Generate platform reports without leaving the admin workspace</h2>
          <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-500">
            Pick a report preset, generate the latest snapshot, and export the data as CSV or JSON for audits,
            operations reviews, finance checks, or team sharing.
          </p>

          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            {reportOptions.map((option) => {
              const isActive = selectedReport === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => setSelectedReport(option.id)}
                  className={`rounded-3xl border p-5 text-left transition ${
                    isActive
                      ? "border-sky-200 bg-sky-50 shadow-sm shadow-sky-100"
                      : "border-slate-100 bg-slate-50 hover:border-sky-100 hover:bg-white"
                  }`}
                >
                  <p className="text-sm font-semibold text-slate-900">{option.label}</p>
                  <p className="mt-2 text-sm leading-6 text-slate-500">{option.description}</p>
                </button>
              );
            })}
          </div>
        </div>

        <div className="rounded-[1.75rem] bg-gradient-to-br from-slate-950 via-sky-950 to-cyan-700 p-6 text-white shadow-xl shadow-slate-200 lg:p-7">
          <p className="text-sm font-semibold uppercase tracking-[0.3em] text-cyan-200">Export Controls</p>
          <h3 className="mt-3 text-2xl font-bold leading-tight">Create a fresh snapshot and share it in the format you need</h3>
          <div className="mt-6 space-y-3 text-sm leading-6 text-slate-100">
            <div className="rounded-2xl border border-white/10 bg-white/10 p-4">
              <span className="font-semibold text-white">Selected report:</span> {reportPayload.title}
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/10 p-4">
              <span className="font-semibold text-white">Last generated:</span> {generatedDateLabel} at {generatedTimeLabel}
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/10 p-4">
              CSV is useful for Excel-style review, JSON is better for archiving or passing data to another system.
            </div>
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={handleGenerate}
              className="rounded-full bg-white px-5 py-3 text-sm font-semibold text-slate-900 transition hover:bg-slate-100"
            >
              Generate report
            </button>
            <button
              type="button"
              onClick={handleDownloadCsv}
              className="rounded-full border border-white/20 bg-white/10 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/15"
            >
              Download CSV
            </button>
            <button
              type="button"
              onClick={handleDownloadJson}
              className="rounded-full border border-white/20 bg-white/10 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/15"
            >
              Download JSON
            </button>
            <button
              type="button"
              onClick={() => openPrintPreview(reportPayload.title, reportPayload.summary, reportPayload.rows)}
              className="rounded-full border border-white/20 bg-white/10 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/15"
            >
              Print preview
            </button>
          </div>
        </div>
      </section>

      <section className="rounded-[1.75rem] border border-slate-100 bg-white p-6 shadow-lg shadow-slate-100 lg:p-7">
        <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.25em] text-sky-600">Report Snapshot</p>
            <h3 className="mt-2 text-xl font-bold text-slate-900">{reportPayload.title}</h3>
          </div>
          <p className="text-sm text-slate-500">Generated on {generatedDateLabel} at {generatedTimeLabel}</p>
        </div>

        <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {reportPayload.summary.map((item) => (
            <div key={item.label} className="rounded-3xl bg-slate-50 p-5">
              <p className="text-xs uppercase tracking-[0.25em] text-slate-400">{item.label}</p>
              <p className="mt-2 text-3xl font-bold text-slate-900">{item.value}</p>
              <p className="mt-2 text-sm leading-6 text-slate-500">{item.note}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-[1.75rem] border border-slate-100 bg-white p-6 shadow-lg shadow-slate-100 lg:p-7">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.25em] text-sky-600">Preview Data</p>
            <h3 className="mt-2 text-xl font-bold text-slate-900">First rows from the generated report</h3>
          </div>
          <p className="text-sm text-slate-500">{reportPayload.rows.length} rows available for export</p>
        </div>

        <div className="mt-6 overflow-x-auto">
          {reportPayload.rows.length ? (
            <table className="min-w-full divide-y divide-slate-200">
              <thead>
                <tr>
                  {Object.keys(reportPayload.rows[0]).map((header) => (
                    <th key={header} className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
                      {header}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {reportPayload.rows.slice(0, 8).map((row, index) => (
                  <tr key={`${row[Object.keys(row)[0]]}-${index}`} className="bg-white">
                    {Object.keys(row).map((header) => (
                      <td key={header} className="px-4 py-4 text-sm text-slate-600">
                        {String(row[header] ?? "")}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div className="rounded-3xl border border-dashed border-slate-200 bg-slate-50 p-6 text-sm text-slate-500">
              No rows are available for the selected report yet.
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default AdminReports;
