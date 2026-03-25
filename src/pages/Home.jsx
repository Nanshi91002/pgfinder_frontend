// import React from "react";
// import { useNavigate } from "react-router-dom";

// const Home = () => {
//   const navigate = useNavigate();

//   return (
//     <div className="bg-gray-50 min-h-screen font-sans">

//       {/* 🔷 Navbar */}
//       <header className="flex justify-between items-center px-12 py-5 bg-white shadow-sm rounded-b-2xl">
//         <h1 className="text-2xl font-bold">
//           PG <span className="text-indigo-600">Finder</span>
//         </h1>

//         <nav className="flex items-center gap-8 text-gray-700 font-medium">
//           <span className="cursor-pointer hover:text-indigo-500">Home</span>
//           <span className="cursor-pointer hover:text-indigo-500">Browse</span>
//           <span className="cursor-pointer hover:text-indigo-500">Register</span>
//           <span className="cursor-pointer hover:text-indigo-500">Login</span>
//         </nav>

//         <div className="flex gap-3">
//           <button
//             onClick={() => navigate("/login")}
//             className="px-5 py-2 rounded-lg bg-gray-100 text-indigo-600 font-semibold"
//           >
//             Login
//           </button>

//           <button
//             onClick={() => navigate("/register")}
//             className="px-5 py-2 rounded-lg text-white font-semibold bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500"
//           >
//             Sign Up
//           </button>
//         </div>
//       </header>

//       {/* 🔷 Hero Section */}
//       <div className="flex items-center justify-between px-16 py-20">

//         {/* LEFT CONTENT */}
//         <div className="max-w-xl">
//           <h1 className="text-5xl font-bold bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 bg-clip-text text-transparent">
//             Find Your Perfect PG
//           </h1>

//           <p className="mt-6 text-gray-600 text-lg">
//             Discover comfortable and affordable PGs near you. 
//             Compare locations, amenities, and pricing to find the perfect stay.
//           </p>

//           <div className="mt-8 flex gap-4">
//             <button
//               onClick={() => navigate("/register")}
//               className="px-6 py-3 rounded-lg text-white font-semibold bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500"
//             >
//               Get Started
//             </button>

//             <button
//               onClick={() => navigate("/browse")}
//               className="px-6 py-3 rounded-lg border-2 border-purple-400 text-purple-500 font-semibold"
//             >
//               Browse PGs
//             </button>
//           </div>
//         </div>

//         {/* RIGHT IMAGE */}
//         <div className="w-[350px] h-[350px] border-2 border-purple-300 rounded-3xl overflow-hidden shadow-md">
//           <img
//             src="https://images.unsplash.com/photo-1560448204-e02f11c3d0e2"
//             alt="PG Room"
//             className="w-full h-full object-cover"
//           />
//         </div>
//       </div>

//       {/* 🔷 Why Choose Section */}
//       <div className="px-16 py-16 text-center">
//         <h2 className="text-3xl font-bold mb-12">
//           Why Choose PG Finder?
//         </h2>

//         <div className="grid grid-cols-3 gap-8">

//           <div className="p-6 bg-white rounded-2xl shadow-md">
//             <h3 className="text-xl font-semibold mb-2 text-indigo-600">
//               Verified Listings
//             </h3>
//             <p className="text-gray-600">
//               All PGs are verified to ensure safety and reliability.
//             </p>
//           </div>

//           <div className="p-6 bg-white rounded-2xl shadow-md">
//             <h3 className="text-xl font-semibold mb-2 text-purple-600">
//               Affordable Prices
//             </h3>
//             <p className="text-gray-600">
//               Compare prices and choose what suits your budget.
//             </p>
//           </div>

//           <div className="p-6 bg-white rounded-2xl shadow-md">
//             <h3 className="text-xl font-semibold mb-2 text-pink-500">
//               Easy Booking
//             </h3>
//             <p className="text-gray-600">
//               Book your PG quickly with a smooth user experience.
//             </p>
//           </div>

//         </div>
//       </div>

//     </div>
//   );
// };

// export default Home;