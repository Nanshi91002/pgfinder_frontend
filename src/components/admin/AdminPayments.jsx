import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import {
  enrichBooking,
  formatCurrency,
  formatDate,
  getBookingStatusMap,
  getLandlordListings,
  getLocalBookings,
} from "./landlordData";

const statusPalette = {
  paid: "bg-emerald-500",
  pending: "bg-amber-400",
  refunded: "bg-rose-400",
};

const cardThemes = [
  "from-violet-600 to-indigo-500 text-white",
  "from-pink-500 to-rose-400 text-white",
  "from-sky-500 to-cyan-400 text-white",
  "from-orange-400 to-amber-300 text-slate-900",
];

const AdminPayments = () => {
  const [payments, setPayments] = useState([]);

  useEffect(() => {
    const listings = getLandlordListings();
    const listingMap = Object.fromEntries(listings.map((item) => [item._id, item]));
    const statusMap = getBookingStatusMap();
    const localBookings = getLocalBookings();

    const hydrate = (apiBookings = []) => {
      const merged = [...localBookings, ...apiBookings]
        .map((item) => enrichBooking(item, listingMap, statusMap))
        .map((booking, index) => {
          const normalizedStatus = String(booking.status || "Pending").toLowerCase();
          const paymentState = normalizedStatus === "rejected"
            ? "refunded"
            : normalizedStatus === "pending"
              ? "pending"
              : "paid";

          return {
            id: booking._id,
            guest: booking.userName,
            email: booking.userEmail,
            property: booking.listing.name,
            location: booking.listing.location,
            amount: Number(booking.amount || 0),
            fee: Math.round(Number(booking.amount || 0) * 0.08),
            net: Math.round(Number(booking.amount || 0) * 0.92),
            status: paymentState,
            bookingStatus: booking.status,
            date: booking.bookingDate,
            payoutEta: new Date(Date.now() + (index + 2) * 86400000).toISOString(),
            method: booking.paymentMethod || "Online",
          };
        })
        .sort((a, b) => new Date(b.date || 0) - new Date(a.date || 0));

      setPayments(merged);
    };

    axios
      .get("/booking/bookings")
      .then((response) => {
        const apiBookings = Array.isArray(response.data?.data) ? response.data.data : [];
        hydrate(apiBookings);
      })
      .catch(() => {
        hydrate();
      });
  }, []);

  const summary = useMemo(() => {
    const gross = payments.reduce((sum, item) => sum + item.amount, 0);
    const fees = payments.reduce((sum, item) => sum + item.fee, 0);
    const pending = payments.filter((item) => item.status === "pending").reduce((sum, item) => sum + item.net, 0);
    const settled = payments.filter((item) => item.status === "paid").reduce((sum, item) => sum + item.net, 0);
    const refunded = payments.filter((item) => item.status === "refunded").reduce((sum, item) => sum + item.amount, 0);
    const byMethod = payments.reduce(
      (acc, item) => {
        const key = String(item.method || "Other").toLowerCase();
        acc[key] = (acc[key] || 0) + item.net;
        return acc;
      },
      {}
    );
    const totalMethodValue = Object.values(byMethod).reduce((sum, value) => sum + value, 0) || 1;

    return {
      gross,
      fees,
      pending,
      settled,
      refunded,
      payoutRate: gross ? Math.round((settled / gross) * 100) : 0,
      methods: [
        { label: "Card", value: byMethod.card || 0, color: "#6d5dfc" },
        { label: "UPI", value: byMethod.upi || 0, color: "#ff5f6d" },
        { label: "Net Banking", value: byMethod.netbanking || 0, color: "#3b82f6" },
        { label: "Cash", value: byMethod.cod || 0, color: "#f59e0b" },
      ].map((item) => ({
        ...item,
        percent: Math.round((item.value / totalMethodValue) * 100),
      })),
      nextPayout: payments.find((item) => item.status === "pending")?.payoutEta || null,
    };
  }, [payments]);

  const metricCards = [
    { label: "Gross collected", value: formatCurrency(summary.gross), note: "All booking collections", theme: cardThemes[0] },
    { label: "Net payout", value: formatCurrency(summary.settled), note: "After platform fee", theme: cardThemes[1] },
    { label: "Pending payout", value: formatCurrency(summary.pending), note: "Queued for release", theme: cardThemes[2] },
    { label: "Refund risk", value: formatCurrency(summary.refunded), note: "Rejected or reversed stays", theme: cardThemes[3] },
  ];

  const payoutRingStyle = {
    background: `conic-gradient(#6d5dfc 0 ${summary.payoutRate}%, #e8eaf6 ${summary.payoutRate}% 100%)`,
  };

  return (
    <div className="space-y-6">
      <section className="rounded-[2rem] border border-slate-100 bg-[linear-gradient(135deg,_#f9fbff,_#eef2ff_45%,_#f6fff9)] p-6 shadow-lg shadow-slate-100 lg:p-8">
        <div className="grid gap-6 xl:grid-cols-[1.08fr_0.92fr]">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.32em] text-violet-600">Payments</p>
            <h2 className="mt-3 text-3xl font-bold text-slate-900">Track landlord earnings in a cleaner finance dashboard</h2>
            <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-600">
              This payments screen follows the lighter premium dashboard direction from your reference with soft cards, colorful metrics, payout visibility, and cleaner money breakdowns.
            </p>

            <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {metricCards.map((card) => (
                <div key={card.label} className={`rounded-[1.75rem] bg-gradient-to-br p-5 shadow-md ${card.theme}`}>
                  <p className="text-xs uppercase tracking-[0.24em] opacity-80">{card.label}</p>
                  <p className="mt-3 text-2xl font-bold">{card.value}</p>
                  <p className="mt-2 text-sm opacity-85">{card.note}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-1">
            <div className="rounded-[1.75rem] border border-white/70 bg-white/90 p-5 shadow-sm backdrop-blur-sm">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-semibold text-slate-900">Payout health</p>
                  <p className="mt-1 text-sm text-slate-500">How much of collected money is already settled</p>
                </div>
                <div className="relative grid h-24 w-24 place-items-center rounded-full" style={payoutRingStyle}>
                  <div className="grid h-16 w-16 place-items-center rounded-full bg-white text-lg font-bold text-slate-900">
                    {summary.payoutRate}%
                  </div>
                </div>
              </div>
              <div className="mt-5 grid gap-3 text-sm text-slate-600">
                <p><span className="font-semibold text-slate-900">Platform fee total:</span> {formatCurrency(summary.fees)}</p>
                <p><span className="font-semibold text-slate-900">Next payout ETA:</span> {summary.nextPayout ? formatDate(summary.nextPayout) : "No pending payout"}</p>
              </div>
            </div>

            <div className="rounded-[1.75rem] border border-white/70 bg-white/90 p-5 shadow-sm backdrop-blur-sm">
              <p className="text-sm font-semibold text-slate-900">Payment mix</p>
              <div className="mt-4 space-y-4">
                {summary.methods.map((method) => (
                  <div key={method.label}>
                    <div className="flex items-center justify-between gap-4 text-sm text-slate-600">
                      <span className="font-medium text-slate-900">{method.label}</span>
                      <span>{method.percent}%</span>
                    </div>
                    <div className="mt-2 h-2.5 rounded-full bg-slate-100">
                      <div className="h-2.5 rounded-full" style={{ width: `${method.percent}%`, backgroundColor: method.color }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.05fr_0.95fr]">
        <div className="rounded-[1.75rem] border border-slate-100 bg-white p-6 shadow-lg shadow-slate-100 lg:p-7">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.25em] text-violet-600">Scheduled payouts</p>
              <h3 className="mt-2 text-xl font-bold text-slate-900">Upcoming releases to your landlord account</h3>
            </div>
            <span className="rounded-full bg-violet-50 px-3 py-1 text-sm font-semibold text-violet-700">Finance view</span>
          </div>

          <div className="mt-6 space-y-4">
            {payments.slice(0, 4).map((payment) => (
              <div key={`${payment.id}-payout`} className="rounded-3xl border border-slate-100 bg-slate-50 p-5">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="text-base font-semibold text-slate-900">{payment.property}</p>
                    <p className="mt-1 text-sm text-slate-500">{payment.guest} • {payment.location}</p>
                  </div>
                  <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold text-white ${statusPalette[payment.status] || "bg-slate-500"}`}>
                    {payment.status}
                  </span>
                </div>
                <div className="mt-4 grid gap-3 sm:grid-cols-3 text-sm text-slate-600">
                  <p><span className="font-semibold text-slate-900">Gross:</span> {formatCurrency(payment.amount)}</p>
                  <p><span className="font-semibold text-slate-900">Net:</span> {formatCurrency(payment.net)}</p>
                  <p><span className="font-semibold text-slate-900">ETA:</span> {formatDate(payment.payoutEta)}</p>
                </div>
              </div>
            ))}
            {payments.length === 0 ? <p className="text-sm text-slate-500">Payments will appear after bookings start coming in.</p> : null}
          </div>
        </div>

        <div className="rounded-[1.75rem] border border-slate-100 bg-white p-6 shadow-lg shadow-slate-100 lg:p-7">
          <p className="text-sm font-semibold uppercase tracking-[0.25em] text-pink-500">Highlights</p>
          <h3 className="mt-2 text-xl font-bold text-slate-900">What this payment view gives your landlord panel</h3>
          <div className="mt-6 grid gap-4">
            <div className="rounded-3xl bg-rose-50 p-5">
              <p className="font-semibold text-slate-900">Colorful finance cards</p>
              <p className="mt-2 text-sm leading-6 text-slate-600">Gross, net, pending, and refund values now surface first instead of being buried in bookings.</p>
            </div>
            <div className="rounded-3xl bg-indigo-50 p-5">
              <p className="font-semibold text-slate-900">Payout health ring</p>
              <p className="mt-2 text-sm leading-6 text-slate-600">A visual payout ratio makes the page feel closer to the premium payment dashboards in your reference.</p>
            </div>
            <div className="rounded-3xl bg-amber-50 p-5">
              <p className="font-semibold text-slate-900">Transaction feed</p>
              <p className="mt-2 text-sm leading-6 text-slate-600">Each booking becomes a payment row with fee, net amount, ETA, and payment method context.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="rounded-[1.75rem] border border-slate-100 bg-white p-6 shadow-lg shadow-slate-100 lg:p-7">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.25em] text-sky-600">Transactions</p>
            <h3 className="mt-2 text-xl font-bold text-slate-900">Recent payment activity</h3>
          </div>
          <span className="rounded-full bg-slate-100 px-3 py-1 text-sm font-semibold text-slate-700">{payments.length} records</span>
        </div>

        <div className="mt-6 overflow-x-auto">
          <table className="min-w-full text-left text-sm text-slate-600">
            <thead>
              <tr className="border-b border-slate-100 text-xs uppercase tracking-[0.22em] text-slate-400">
                <th className="px-4 py-3 font-semibold">Guest</th>
                <th className="px-4 py-3 font-semibold">Property</th>
                <th className="px-4 py-3 font-semibold">Method</th>
                <th className="px-4 py-3 font-semibold">Gross</th>
                <th className="px-4 py-3 font-semibold">Net</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold">Date</th>
              </tr>
            </thead>
            <tbody>
              {payments.map((payment) => (
                <tr key={payment.id} className="border-b border-slate-100 last:border-b-0">
                  <td className="px-4 py-4">
                    <p className="font-semibold text-slate-900">{payment.guest}</p>
                    <p className="mt-1 text-xs text-slate-500">{payment.email}</p>
                  </td>
                  <td className="px-4 py-4">{payment.property}</td>
                  <td className="px-4 py-4">{payment.method}</td>
                  <td className="px-4 py-4 font-semibold text-slate-900">{formatCurrency(payment.amount)}</td>
                  <td className="px-4 py-4 font-semibold text-violet-700">{formatCurrency(payment.net)}</td>
                  <td className="px-4 py-4">
                    <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold text-white ${statusPalette[payment.status] || "bg-slate-500"}`}>
                      {payment.status}
                    </span>
                  </td>
                  <td className="px-4 py-4">{formatDate(payment.date)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {payments.length === 0 ? <p className="px-4 py-8 text-center text-sm text-slate-500">No payment records yet.</p> : null}
        </div>
      </section>
    </div>
  );
};

export default AdminPayments;
