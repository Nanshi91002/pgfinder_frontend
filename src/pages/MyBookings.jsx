import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate, useLocation } from "react-router-dom";

const MyBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [paymentMethod, setPaymentMethod] = useState("card");
  const [paymentSuccess, setPaymentSuccess] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const selectedPG = location.state?.selectedPG;

  const localStorageKey = "pgfinder.bookings";

  const getLocalBookings = () => {
    try {
      const saved = localStorage.getItem(localStorageKey);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  };

  const saveLocalBookings = (bookingsToSave) => {
    try {
      localStorage.setItem(localStorageKey, JSON.stringify(bookingsToSave));
    } catch (err) {
      console.warn("Could not save local bookings", err);
    }
  };

  const fetchBookings = async () => {
    try {
      const userId = localStorage.getItem("userId");

      if (!userId) {
        navigate("/login");
        return;
      }

      const res = await axios.get("/booking/bookings");
      console.log("booking response", res.data);

      const apiBookings = Array.isArray(res.data.data) ? res.data.data : [];
      const userBookings = apiBookings.filter((b) => {
        const bookingUserId = b.user_id?._id || b.user_id;
        return bookingUserId === userId;
      });

      const localBookings = getLocalBookings().filter((b) => b.userId === userId);

      setBookings([...localBookings, ...userBookings]);
    } catch (err) {
      console.log(err);
      const userId = localStorage.getItem("userId");
      const localBookings = getLocalBookings().filter((b) => b.userId === userId);
      setBookings(localBookings);
    }
  };

  const handleConfirmPayment = () => {
    if (!selectedPG) return;

    const userId = localStorage.getItem("userId");
    const newBooking = {
      _id: `local-${Date.now()}`,
      pg_id: selectedPG,
      booking_date: new Date().toISOString(),
      status: "Confirmed",
      userId,
    };

    setBookings((prev) => {
      const next = [newBooking, ...prev];
      saveLocalBookings(next);
      return next;
    });

    setPaymentSuccess(true);
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  return (
    <div className="bg-gray-50 min-h-screen font-sans">

      {/* 🔷 Navbar */}
      {/* <header className="flex justify-between items-center px-12 py-5 bg-white shadow-sm rounded-b-2xl">
        <h1 onClick={() => navigate("/")} className="text-2xl font-bold cursor-pointer">
          PG <span className="text-indigo-600">Finder</span>
        </h1>

        {/* <nav className="flex gap-8 text-gray-700 font-medium">
          <span onClick={() => navigate("/")} className="cursor-pointer hover:text-indigo-500">Home</span>
          <span onClick={() => navigate("/browse")} className="cursor-pointer hover:text-indigo-500">Browse</span>
          <span className="text-indigo-600 font-semibold">My Bookings</span>
        </nav> */}
      {/* </header> */} 

      {/* 🔷 Title */}
      <div className="px-16 py-10">
        <h1 className="text-4xl font-bold text-center mb-12">
          My <span className="text-purple-600">Bookings</span>
        </h1>

        {/* ✅ Quick booking / payment flow from Browse */}
        {selectedPG && !paymentSuccess && (
          <div className="bg-white rounded-2xl shadow-md p-6 mb-8">
            <h2 className="text-2xl font-bold text-indigo-600 mb-4">
              Booking: {selectedPG.name}
            </h2>
            <p className="text-gray-700">📍 {selectedPG.location}</p>
            <p className="text-gray-700">🏠 {selectedPG.address || "Not specified"}</p>
            <p className="text-gray-700">🛏 {selectedPG.facilities}</p>
            <p className="text-gray-700">₹ {selectedPG.rent} / month</p>

            <div className="mt-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Choose payment method
              </label>
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
                className="w-full border rounded-lg p-2"
              >
                <option value="card">Credit/Debit Card</option>
                <option value="upi">UPI</option>
                <option value="netbanking">Net Banking</option>
                <option value="cod">Cash on Delivery</option>
              </select>
            </div>

            <button
              onClick={handleConfirmPayment}
              className="mt-5 px-6 py-2 rounded-lg text-white font-semibold bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500"
            >
              Pay ₹ {selectedPG.rent}
            </button>

            <button
              onClick={() => navigate("/user/browse")}
              className="mt-3 px-6 py-2 rounded-lg bg-gray-200 text-gray-700 font-medium"
            >
              Cancel
            </button>
          </div>
        )}

        {paymentSuccess && selectedPG && (
          <div className="bg-green-50 border border-green-200 rounded-2xl p-6 mb-8">
            <h2 className="text-2xl font-bold text-green-700 mb-2">Payment successful!</h2>
            <p className="text-green-700">Your booking for {selectedPG.name} is confirmed.</p>
            <p className="text-green-700">Method: {paymentMethod}</p>
            <button
              onClick={() => navigate("/user/browse")}
              className="mt-4 px-6 py-2 rounded-lg text-white font-semibold bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500"
            >
              Continue browsing
            </button>
          </div>
        )}

        {/* ✅ IF BOOKINGS EXIST */}
        {bookings.length > 0 ? (
          <div className="grid grid-cols-3 gap-8">
            {bookings.map((booking) => (
              <div key={booking._id} className="bg-white rounded-2xl shadow-md hover:shadow-xl transition">

                <div className="aspect-square w-full overflow-hidden">
                  <img
                    src={
                      booking.pg_id && typeof booking.pg_id !== "string" && booking.pg_id.image
                        ? booking.pg_id.image
                        : "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2"
                    }
                    alt={
                      booking.pg_id && typeof booking.pg_id !== "string"
                        ? booking.pg_id.name
                        : "PG Image"
                    }
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="p-5">
                  <h2 className="text-xl font-semibold text-indigo-600">
                    {typeof booking.pg_id === "string"
                      ? `PG ID: ${booking.pg_id}`
                      : booking.pg_id?.name || "PG not available"}
                  </h2>

                  {booking.pg_id && typeof booking.pg_id !== "string" && (
                    <>
                      <p className="text-gray-600 mt-2">📍 {booking.pg_id.location}</p>
                      <p className="text-gray-600">🏠 {booking.pg_id.address || "N/A"}</p>
                      <p className="text-gray-600">🛏 Facility: {booking.pg_id.facilities || "N/A"}</p>
                      <p className="text-gray-600">🛋️ Room: {booking.pg_id.roomType || "N/A"}</p>
                      <p className="text-gray-600">👥 Occupancy: {booking.pg_id.occupancy || "N/A"}</p>
                      <p className="text-gray-600">⭐ Rating: {booking.pg_id.rating || "N/A"}</p>
                      <p className="text-gray-600">🚪 Available: {booking.pg_id.availableRooms || "N/A"} rooms</p>
                      <p className="text-purple-600 font-bold mt-2">₹ {booking.pg_id.rent || "—"}</p>
                    </>
                  )}

                  {(!booking.pg_id || typeof booking.pg_id === "string") && (
                    <>
                      <p className="text-gray-600 mt-2">📍 Unknown location</p>
                      <p className="text-gray-600">🏠 N/A</p>
                      <p className="text-gray-600">🛏 Facility: N/A</p>
                      <p className="text-gray-600">🛋️ Room: N/A</p>
                      <p className="text-gray-600">👥 Occupancy: N/A</p>
                      <p className="text-gray-600">⭐ Rating: N/A</p>
                      <p className="text-gray-600">🚪 Available: N/A rooms</p>
                      <p className="text-purple-600 font-bold mt-2">₹ —</p>
                    </>
                  )}

                  <p className="text-sm text-gray-500 mt-2">
                    📅 {new Date(booking.booking_date).toLocaleDateString()}
                  </p>

                  <p className="text-green-600 font-semibold mt-2">
                    Status: {booking.status}
                  </p>
                </div>

              </div>
            ))}
          </div>
        ) : null}

        {bookings.length === 0 && !selectedPG && !paymentSuccess && (
          /* ❌ EMPTY STATE IMPROVED */
          <div className="flex flex-col items-center justify-center mt-20">

            <img
              src="https://cdn-icons-png.flaticon.com/512/4076/4076549.png"
              className="w-40 mb-6 opacity-80"
            />

            <h2 className="text-xl font-semibold text-gray-700">
              No bookings yet 😔
            </h2>

            <p className="text-gray-500 mt-2">
              Start exploring PGs and book your perfect stay!
            </p>

            <button
              onClick={() => navigate("/browse")}
              className="mt-6 px-6 py-3 rounded-lg text-white font-semibold bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500"
            >
              Browse PGs
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default MyBookings;