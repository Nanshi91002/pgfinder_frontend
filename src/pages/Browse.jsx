import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const Browse = () => {
  const navigate = useNavigate();
  const [pgs, setPgs] = useState([
    {
      _id: "1",
      name: "Sunrise PG",
      location: "ahmedabad",
      address: "Sector 14, Near City Mall",
      facilities: "wifi, common kitchen",
      roomType: "Single Ac",
      occupancy: "Single",
      rating: 4.7,
      availableRooms: 5,
      rent: 6500,
      image:
        "https://plus.unsplash.com/premium_photo-1705262413765-5fe7a310d4e6?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MTl8fHJvb218ZW58MHx8MHx8fDA%3D",
    },
    {
      _id: "2",
      name: "Comfort Stay PG",
      location: "surat",
      address:"501,upper street,Dmart",
      facilities: "food",
      roomType:"Double Bed Room",
      occupancy:"Double",
      rating:"5.00",
      rent: 7500,
      availableRooms:"9",
      image:
        "https://images.unsplash.com/photo-1577926866949-c1ed2147d862?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MzJ8fHJvb218ZW58MHx8MHx8fDA%3D",
    },
    {
      _id: "3",
      name: "Elite Residency",
      location: "rajkot",
      address: "Vidhyanagar, Near Tech Park",
      facilities: "ac, laundry",
      roomType: "3-Bed Room",
      occupancy: "Triple",
      rating: 4.8,
      availableRooms: 2,
      rent: 9000,
      image:
        "https://plus.unsplash.com/premium_photo-1684338795288-097525d127f0?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8ODF8fHJvb218ZW58MHx8MHx8fDA%3D",
    },
    {
      _id: "4",
      name: "Shiv Residency",
      location: "Ahmedabad",
      address: "Paldi, Near Bus Stand",
      facilities: "ac, wifi, breakfast",
      roomType: "Single Deluxe",
      occupancy: "Single",
      rating: 4.9,
      availableRooms: 3,
      rent: 15000,
      image:
        "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=1200&q=80",
    },
    {
      _id: "5",
      name: "Lotus PG",
      location: "Surat",
      address: "Majura Gate, Near Bus Depot",
      facilities: "wifi, food, laundry",
      roomType: "Double Sharing",
      occupancy: "Double",
      rating: 4.5,
      availableRooms: 7,
      rent: 7200,
      image:
        "https://images.unsplash.com/photo-1570129477492-45c003edd2be?auto=format&fit=crop&w=1200&q=80",
    },
    {
      _id: "6",
      name: "Gem Inn",
      location: "Ahmedabad",
      address: "Navrangpura, Near Khanpur",
      facilities: "ac, wifi, housekeeping",
      roomType: "Single Premium",
      occupancy: "Single",
      rating: 4.6,
      availableRooms: 4,
      rent: 8500,
      image:
        "https://images.unsplash.com/photo-1564078516393-cf04bd966897?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8Nnx8cm9vbXxlbnwwfHwwfHx8MA%3D%3D",
    },
    {
      _id: "7",
      name: "Blue Sky PG",
      location: "Rajkot",
      address: "Saurashtra University Rd, Near Mall",
      facilities: "ac, shared kitchen, security",
      roomType: "Triple",
      occupancy: "Triple",
      rating: 4.4,
      availableRooms: 9,
      rent: 7900,
      image: "https://images.unsplash.com/photo-1618221118493-9cfa1a1c00da?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MTl8fGJlZHJvb218ZW58MHx8MHx8fDA%3D",
}
  ]);

  const fetchPGs = async () => {
    try {
      const res = await axios.get("/pg/pg");
      if (Array.isArray(res.data.data) && res.data.data.length > 0) {
        setPgs(res.data.data);
      }
    } catch (err) {
      console.log(err);
    }
  };

  useEffect(() => {
    fetchPGs();
  }, []);

  return (
    <div className="bg-gray-50 min-h-screen px-16 py-10">

      {/* 🔷 Title */}
      <h1 className="text-4xl font-bold text-center mb-12">
        Browse <span className="text-indigo-600">PGs</span>
      </h1>

      {/* 🔷 Grid */}
      <div className="grid grid-cols-3 gap-8">

        {pgs.map((pg) => (
          <div
            key={pg._id}
            className="bg-white rounded-2xl shadow-md overflow-hidden hover:shadow-xl transition"
          >
            {/* 🔷 Image */}
            <div className="aspect-square w-full overflow-hidden">
              <img
                src={pg.image || "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2"}
                alt={pg.name}
                className="w-full h-full object-cover"
              />
            </div>

            {/* 🔷 Content */}
            <div className="p-5">
              <h2 className="text-xl font-semibold text-indigo-600">
                {pg.name}
              </h2>

              <p className="text-gray-600 mt-2">📍 {pg.location}</p>
              {pg.address && <p className="text-gray-600">🏠 {pg.address}</p>}
              <p className="text-gray-600">🛏 Facility: {pg.facilities || "N/A"}</p>
              {pg.roomType && <p className="text-gray-600">🛋️ Room: {pg.roomType}</p>}
              {pg.occupancy && <p className="text-gray-600">👥 Occupancy: {pg.occupancy}</p>}
              <p className="text-gray-600">⭐ Rating: {pg.rating ?? "N/A"}</p>
              <p className="text-gray-600">🚪 Available: {pg.availableRooms ?? "N/A"} rooms</p>
              <p className="text-lg font-bold mt-3 text-purple-600">₹ {pg.rent} / month</p>

              {/* 🔷 Button */}
              <button
                onClick={() => navigate("/user/booking", { state: { selectedPG: pg } })}
                className="mt-4 w-full py-2 rounded-lg text-white font-semibold bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500"
              >
                Book Now
              </button>
            </div>
          </div>
        ))}

      </div>

      {/* 🔷 Empty State */}
      {pgs.length === 0 && (
        <p className="text-center text-gray-500 mt-10">
          No PGs available
        </p>
      )}
    </div>
  );
};

export default Browse;