import React from "react";
import { useNavigate } from "react-router-dom";

const Home = () => {
  const navigate = useNavigate();

  return (
    <div className="bg-gray-50 min-h-screen font-sans">

      {/* 🔷 Navbar */}
      <header className="flex justify-between items-center px-12 py-5 bg-white shadow-sm rounded-b-2xl sticky top-0 z-50">
        <h1 className="text-2xl font-bold">
          PG <span className="bg-gradient-to-r from-indigo-600 via-purple-500 to-pink-500 bg-clip-text text-transparent">Finder</span>
        </h1>

        <nav className="flex items-center gap-8 text-gray-700 font-medium">
          <span className="cursor-pointer hover:text-indigo-500 transition">Home</span>
          <span
            onClick={() => navigate("/browse")}
            className="cursor-pointer hover:text-purple-500 transition"
          >
            Browse PGs
          </span>
          <span
            onClick={() => navigate("/register")}
            className="cursor-pointer hover:text-pink-500 transition"
          >
            Post PG
          </span>
          <span
            onClick={() => navigate("/login")}
            className="cursor-pointer hover:text-indigo-500 transition"
          >
            Login
          </span>
        </nav>

        <div className="flex gap-3">
          <button
            onClick={() => navigate("/login")}
            className="px-5 py-2 rounded-lg bg-gray-100 text-indigo-600 font-semibold hover:bg-gray-200 transition"
          >
            Login
          </button>

          <button
            onClick={() => navigate("/signup")}
            className="px-5 py-2 rounded-lg text-white font-semibold bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 hover:shadow-lg transition"
          >
            Sign Up
          </button>
        </div>
      </header>

      {/* 🔷 Hero Section */}
      <div className="flex flex-col md:flex-row items-center justify-between px-10 md:px-16 py-20 gap-10 bg-gradient-to-br from-white via-indigo-50 to-purple-50">

        {/* LEFT CONTENT */}
        <div className="max-w-2xl">
          <h1 className="text-5xl md:text-6xl font-bold bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 bg-clip-text text-transparent mb-6">
            Find Your Perfect Monthly PG
          </h1>

          <p className="text-lg text-gray-700 mb-4 leading-relaxed">
            Discover verified, affordable paying guest (PG) accommodations in your city. Whether you're a student pursuing higher education or a working professional seeking comfort and convenience, PG Finder connects you with the best monthly rental PGs tailored to your lifestyle.
          </p>

          <p className="text-base text-gray-600 mb-8">
            ✨ Verified & trustworthy listings • 🔍 Filter by amenities & budget • 💰 Transparent monthly rents • ⚡ Zero brokerage, direct from owners
          </p>

          <div className="flex gap-4 flex-wrap">
            <button
              onClick={() => navigate("/signup")}
              className="px-8 py-3 rounded-lg text-white font-semibold bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 hover:shadow-xl transition transform hover:scale-105"
            >
              Find Your PG Now
            </button>

            <button
              onClick={() => navigate("/browse")}
              className="px-8 py-3 rounded-lg border-2 border-purple-400 text-purple-600 font-semibold hover:bg-purple-50 transition"
            >
              Browse All PGs
            </button>
          </div>
        </div>

        {/* RIGHT IMAGE */}
        <div className="w-full md:w-[450px]">
          <div className="relative">
            <div className="absolute inset-0 bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 rounded-3xl blur-xl opacity-30"></div>
            <img
              src="https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=500&h=500&fit=crop"
              alt="Modern PG Room"
              className="w-full rounded-3xl shadow-2xl relative z-10 border-4 border-white"
            />
          </div>
        </div>
      </div>

      {/* 🔷 Audience Sections - Students & Professionals */}
      <div className="px-10 md:px-16 py-20">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold mb-4 text-gray-900">PG Finder For Everyone</h2>
          <p className="text-lg text-gray-600">Tailored monthly PG accommodations for your needs</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-10">

          {/* Students */}
          <div className="bg-gradient-to-br from-indigo-500 to-indigo-600 rounded-3xl p-10 text-white shadow-lg hover:shadow-xl transition">
            <div className="mb-6">
              <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center mb-4">
                <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M10.707 1.707a1 1 0 00-1.414 0l-6 6a1 1 0 101.414 1.414L9 4.414V17a1 1 0 102 0V4.414l4.293 4.293a1 1 0 001.414-1.414l-6-6z"></path>
                </svg>
              </div>
              <h3 className="text-3xl font-bold">For Students</h3>
            </div>
            <ul className="space-y-3 mb-8 text-lg">
              <li className="flex items-start gap-3">
                <span className="text-xl">✓</span>
                <span>Budget-friendly monthly rents starting from ₹3,000</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-xl">✓</span>
                <span>PGs near colleges, universities & coaching centers</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-xl">✓</span>
                <span>Shared & private rooms with flexible sharing options</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-xl">✓</span>
                <span>Utilities included (Water, Electricity, WiFi)</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-xl">✓</span>
                <span>Month-to-month rentals with easy exit</span>
              </li>
            </ul>
            <button
              onClick={() => navigate("/register")}
              className="w-full py-3 rounded-lg bg-white text-indigo-600 font-bold text-lg hover:bg-gray-100 transition"
            >
              Find Student PGs
            </button>
          </div>

          {/* Working Professionals */}
          <div className="bg-gradient-to-br from-purple-500 via-pink-500 to-pink-600 rounded-3xl p-10 text-white shadow-lg hover:shadow-xl transition">
            <div className="mb-6">
              <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center mb-4">
                <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z"></path>
                </svg>
              </div>
              <h3 className="text-3xl font-bold">For Working Professionals</h3>
            </div>
            <ul className="space-y-3 mb-8 text-lg">
              <li className="flex items-start gap-3">
                <span className="text-xl">✓</span>
                <span>Furnished PG rooms with modern furnishings</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-xl">✓</span>
                <span>Premium locations near business hubs & offices</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-xl">✓</span>
                <span>Private rooms with attached bathrooms</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-xl">✓</span>
                <span>24/7 security, parking & included amenities</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-xl">✓</span>
                <span>Flexible lease terms for short to long-term stay</span>
              </li>
            </ul>
            <button
              onClick={() => navigate("/register")}
              className="w-full py-3 rounded-lg bg-white text-pink-600 font-bold text-lg hover:bg-gray-100 transition"
            >
              Find Professional PGs
            </button>
          </div>

        </div>
      </div>

      {/* 🔷 What's Included in Our PGs */}
      <div className="px-10 md:px-16 py-20 bg-gradient-to-r from-indigo-50 via-purple-50 to-pink-50">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold mb-4 text-gray-900">What's Included in Our PGs?</h2>
          <p className="text-lg text-gray-600">Standard amenities and features in our verified PG listings</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">

          {/* Feature 1 */}
          <div className="group p-8 bg-white rounded-2xl shadow-md hover:shadow-xl transition duration-300 border-l-4 border-indigo-500">
            <div className="w-14 h-14 bg-gradient-to-r from-indigo-100 to-indigo-50 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition">
              <svg className="w-7 h-7 text-indigo-600" fill="currentColor" viewBox="0 0 20 20">
                <path d="M10.5 1.5H3.75A2.25 2.25 0 001.5 3.75v12.5A2.25 2.25 0 003.75 18.5h12.5a2.25 2.25 0 002.25-2.25V9.5m-15-4h3m-3 4h3m-3 4h3m6-12v3m0 3v3"></path>
              </svg>
            </div>
            <h3 className="text-xl font-semibold mb-2 text-indigo-600">Furnished Rooms</h3>
            <p className="text-gray-600">Bed, wardrobe, table & chair included in every room</p>
          </div>

          {/* Feature 2 */}
          <div className="group p-8 bg-white rounded-2xl shadow-md hover:shadow-xl transition duration-300 border-l-4 border-purple-500">
            <div className="w-14 h-14 bg-gradient-to-r from-purple-100 to-purple-50 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition">
              <svg className="w-7 h-7 text-purple-600" fill="currentColor" viewBox="0 0 20 20">
                <path d="M4 4a2 2 0 00-2 2v4a2 2 0 002 2V6h10a2 2 0 00-2-2H4zm2 6a2 2 0 012-2h8a2 2 0 012 2v4a2 2 0 01-2 2H8a2 2 0 01-2-2v-4zm6 4a2 2 0 100-4 2 2 0 000 4z"></path>
              </svg>
            </div>
            <h3 className="text-xl font-semibold mb-2 text-purple-600">Utilities Included</h3>
            <p className="text-gray-600">Water, electricity, internet & basic maintenance covered</p>
          </div>

          {/* Feature 3 */}
          <div className="group p-8 bg-white rounded-2xl shadow-md hover:shadow-xl transition duration-300 border-l-4 border-pink-500">
            <div className="w-14 h-14 bg-gradient-to-r from-pink-100 to-pink-50 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition">
              <svg className="w-7 h-7 text-pink-600" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z"></path>
              </svg>
            </div>
            <h3 className="text-xl font-semibold mb-2 text-pink-600">24/7 Security</h3>
            <p className="text-gray-600">24-hour security staff & CCTV surveillance</p>
          </div>

          {/* Feature 4 */}
          <div className="group p-8 bg-white rounded-2xl shadow-md hover:shadow-xl transition duration-300 border-l-4 border-indigo-500">
            <div className="w-14 h-14 bg-gradient-to-r from-indigo-100 to-indigo-50 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition">
              <svg className="w-7 h-7 text-indigo-600" fill="currentColor" viewBox="0 0 20 20">
                <path d="M9 2a1 1 0 000 2h2a1 1 0 100-2H9z"></path>
                <path fillRule="evenodd" d="M4 5a2 2 0 012-2 1 1 0 000 2H3a1 1 0 00-1 1v12a1 1 0 001 1h14a1 1 0 001-1V6a1 1 0 00-1-1h-3a1 1 0 000-2 2 2 0 00-2-2H6a2 2 0 00-2 2z"></path>
              </svg>
            </div>
            <h3 className="text-xl font-semibold mb-2 text-indigo-600">Common Areas</h3>
            <p className="text-gray-600">Spacious kitchen, lounge & recreational spaces</p>
          </div>

          {/* Feature 5 */}
          <div className="group p-8 bg-white rounded-2xl shadow-md hover:shadow-xl transition duration-300 border-l-4 border-purple-500">
            <div className="w-14 h-14 bg-gradient-to-r from-purple-100 to-purple-50 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition">
              <svg className="w-7 h-7 text-purple-600" fill="currentColor" viewBox="0 0 20 20">
                <path d="M8 16.5a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0zM15 16.5a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0z"></path>
                <path d="M3 4a1 1 0 00-1 1v10a1 1 0 001 1h1.05a2.5 2.5 0 014.9 0H10a1 1 0 001-1V5a1 1 0 00-1-1H3zM14 7a1 1 0 00-1 1v6.05A2.5 2.5 0 0115.95 16H17a1 1 0 001-1v-5a1 1 0 00-.293-.707l-2-2A1 1 0 0015 7h-1z"></path>
              </svg>
            </div>
            <h3 className="text-xl font-semibold mb-2 text-purple-600">Laundry Service</h3>
            <p className="text-gray-600">Weekly or on-demand laundry service available</p>
          </div>

          {/* Feature 6 */}
          <div className="group p-8 bg-white rounded-2xl shadow-md hover:shadow-xl transition duration-300 border-l-4 border-pink-500">
            <div className="w-14 h-14 bg-gradient-to-r from-pink-100 to-pink-50 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition">
              <svg className="w-7 h-7 text-pink-600" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v2a1 1 0 001 1h1a1 1 0 000 2H2a1 1 0 00-1 1v3a1 1 0 001 1h1a1 1 0 000 2H2a1 1 0 001 1h2v1a1 1 0 102 0v-1h3v1a1 1 0 102 0v-1h3v1a1 1 0 102 0v-1h2a1 1 0 001-1h1a1 1 0 100-2h-1a1 1 0 010-2h1a1 1 0 00-1-1v-3a1 1 0 00-1-1h-1a1 1 0 000-2h1V6a2 2 0 00-2-2h-1V3a1 1 0 00-1-1H6zm3 5a1 1 0 011 1v1h1a1 1 0 110 2h-1v1a1 1 0 11-2 0v-1H8a1 1 0 110-2h1v-1a1 1 0 011-1z"></path>
              </svg>
            </div>
            <h3 className="text-xl font-semibold mb-2 text-pink-600">Monthly Flat Rent</h3>
            <p className="text-gray-600">One fixed monthly rent - no hidden charges</p>
          </div>

        </div>
      </div>

      {/* 🔷 Room Types Section */}
      <div className="px-10 md:px-16 py-20">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold mb-4 text-gray-900">Choose Your Room Type</h2>
          <p className="text-lg text-gray-600">Different options to suit your comfort & budget</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">

          {/* Single Room */}
          <div className="bg-white rounded-2xl overflow-hidden shadow-md hover:shadow-xl transition transform hover:-translate-y-2">
            <div className="h-40 overflow-hidden">
              <img src="https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?w=400&h=300&fit=crop" className="w-full h-full object-cover" />
            </div>
            <div className="p-6">
              <h3 className="text-2xl font-semibold text-indigo-600 mb-3">Single Room</h3>
              <ul className="text-gray-600 text-sm space-y-2 mb-6">
                <li>• Private room, exclusive use</li>
                <li>• Attached or shared bathroom</li>
                <li>• Best for professionals</li>
                <li>• ₹5,000 - ₹12,000/month</li>
              </ul>
              <button
                onClick={() => navigate("/register")}
                className="w-full py-2 rounded-lg text-white bg-gradient-to-r from-indigo-500 to-indigo-600 hover:shadow-lg transition text-sm font-semibold"
              >
                Explore Single Rooms
              </button>
            </div>
          </div>

          {/* Double Sharing */}
          <div className="bg-white rounded-2xl overflow-hidden shadow-md hover:shadow-xl transition transform hover:-translate-y-2">
            <div className="h-40 overflow-hidden">
              <img src="https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=400&h=300&fit=crop" alt="Double Sharing" className="w-full h-full object-cover" />
            </div>
            <div className="p-6">
              <h3 className="text-2xl font-semibold text-purple-600 mb-3">Double Sharing</h3>
              <ul className="text-gray-600 text-sm space-y-2 mb-6">
                <li>• Share with one roommate</li>
                <li>• Individual lockers & study space</li>
                <li>• Great for students</li>
                <li>• ₹3,500 - ₹7,000/month</li>
              </ul>
              <button
                onClick={() => navigate("/register")}
                className="w-full py-2 rounded-lg text-white bg-gradient-to-r from-purple-500 to-purple-600 hover:shadow-lg transition text-sm font-semibold"
              >
                Explore Double Rooms
              </button>
            </div>
          </div>

          {/* Triple Sharing */}
          <div className="bg-white rounded-2xl overflow-hidden shadow-md hover:shadow-xl transition transform hover:-translate-y-2">
            <div className="h-40 overflow-hidden">
              <img src="https://images.unsplash.com/photo-1615874959474-d609969a20ed?w=400&h=300&fit=crop" />
            </div>
            <div className="p-6">
              <h3 className="text-2xl font-semibold text-pink-600 mb-3">Triple Sharing</h3>
              <ul className="text-gray-600 text-sm space-y-2 mb-6">
                <li>• Share with two roommates</li>
                <li>• Cost-effective option</li>
                <li>• Perfect for budget students</li>
                <li>• ₹2,500 - ₹5,000/month</li>
              </ul>
              <button
                onClick={() => navigate("/register")}
                className="w-full py-2 rounded-lg text-white bg-gradient-to-r from-pink-500 to-pink-600 hover:shadow-lg transition text-sm font-semibold"
              >
                Explore Triple Rooms
              </button>
            </div>
          </div>

        </div>
      </div>

      {/* 🔷 How It Works */}
      <div className="px-10 md:px-16 py-20 bg-gray-100">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold mb-4 text-gray-900">How PG Finder Works</h2>
          <p className="text-lg text-gray-600">Find your PG in 4 easy steps</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">

          {/* Step 1 */}
          <div className="relative">
            <div className="flex flex-col items-center text-center">
              <div className="w-16 h-16 bg-gradient-to-r from-indigo-500 to-indigo-600 rounded-full flex items-center justify-center text-white font-bold text-xl mb-4">1</div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Sign Up</h3>
              <p className="text-gray-600 text-sm">Create your account with email or phone in 30 seconds</p>
            </div>
            <div className="hidden md:block absolute top-8 right-0 w-full h-1 bg-gradient-to-r from-indigo-300 to-transparent"></div>
          </div>

          {/* Step 2 */}
          <div className="relative">
            <div className="flex flex-col items-center text-center">
              <div className="w-16 h-16 bg-gradient-to-r from-purple-500 to-purple-600 rounded-full flex items-center justify-center text-white font-bold text-xl mb-4">2</div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Search & Filter</h3>
              <p className="text-gray-600 text-sm">Filter by location, budget, room type & amenities</p>
            </div>
            <div className="hidden md:block absolute top-8 right-0 w-full h-1 bg-gradient-to-r from-purple-300 to-transparent"></div>
          </div>

          {/* Step 3 */}
          <div className="relative">
            <div className="flex flex-col items-center text-center">
              <div className="w-16 h-16 bg-gradient-to-r from-pink-500 to-pink-600 rounded-full flex items-center justify-center text-white font-bold text-xl mb-4">3</div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">View Details</h3>
              <p className="text-gray-600 text-sm">Check room photos, rent details & amenities</p>
            </div>
            <div className="hidden md:block absolute top-8 right-0 w-full h-1 bg-gradient-to-r from-pink-300 to-transparent"></div>
          </div>

          {/* Step 4 */}
          <div>
            <div className="flex flex-col items-center text-center">
              <div className="w-16 h-16 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 rounded-full flex items-center justify-center text-white font-bold text-xl mb-4">4</div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Book PG</h3>
              <p className="text-gray-600 text-sm">Contact owner, visit & complete monthly rental agreement</p>
            </div>
          </div>

        </div>
      </div>

      {/* 🔷 Why Choose PG Finder */}
      <div className="px-10 md:px-16 py-20">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold mb-4 text-gray-900">Why Choose PG Finder?</h2>
          <p className="text-lg text-gray-600">The trusted platform for monthly PG accommodations</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">

          {/* Benefit 1 */}
          <div className="p-8 bg-white rounded-2xl shadow-md hover:shadow-xl transition border-l-4 border-indigo-500">
            <div className="w-14 h-14 bg-gradient-to-r from-indigo-100 to-indigo-50 rounded-xl flex items-center justify-center mb-4">
              <svg className="w-7 h-7 text-indigo-600" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 3.062v6.757a1 1 0 01-.940 1.017 48.412 48.412 0 01-15.396 0 1 1 0 01-.94-1.017v-6.757a3.066 3.066 0 012.812-3.062z"></path>
              </svg>
            </div>
            <h3 className="text-xl font-semibold mb-3 text-indigo-600">Verified PGs</h3>
            <p className="text-gray-600">Every PG is verified by our team for authenticity & quality. Direct listings from PG owners with zero brokerage.</p>
          </div>

          {/* Benefit 2 */}
          <div className="p-8 bg-white rounded-2xl shadow-md hover:shadow-xl transition border-l-4 border-purple-500">
            <div className="w-14 h-14 bg-gradient-to-r from-purple-100 to-purple-50 rounded-xl flex items-center justify-center mb-4">
              <svg className="w-7 h-7 text-purple-600" fill="currentColor" viewBox="0 0 20 20">
                <path d="M8.5 13a3.5 3.5 0 01-.369-6.98 4 4 0 117.753-1.3A4.5 4.5 0 1113.5 13H11V9.413l1.293 1.293a1 1 0 001.414-1.414l-3-3a1 1 0 00-1.414 0l-3 3a1 1 0 001.414 1.414L9 9.414V13H8.5z"></path>
              </svg>
            </div>
            <h3 className="text-xl font-semibold mb-3 text-purple-600">Transparent Pricing</h3>
            <p className="text-gray-600">See all monthly rent details upfront - utilities included, security deposit, notice period. No hidden charges ever.</p>
          </div>

          {/* Benefit 3 */}
          <div className="p-8 bg-white rounded-2xl shadow-md hover:shadow-xl transition border-l-4 border-pink-500">
            <div className="w-14 h-14 bg-gradient-to-r from-pink-100 to-pink-50 rounded-xl flex items-center justify-center mb-4">
              <svg className="w-7 h-7 text-pink-600" fill="currentColor" viewBox="0 0 20 20">
                <path d="M2 11a1 1 0 011-1h2a1 1 0 011 1v5a1 1 0 01-1 1H3a1 1 0 01-1-1v-5zM8 7a1 1 0 011-1h2a1 1 0 011 1v9a1 1 0 01-1 1H9a1 1 0 01-1-1V7zM14 4a1 1 0 011-1h2a1 1 0 011 1v12a1 1 0 01-1 1h-2a1 1 0 01-1-1V4z"></path>
              </svg>
            </div>
            <h3 className="text-xl font-semibold mb-3 text-pink-600">Easy Comparison</h3>
            <p className="text-gray-600">Filter & compare multiple PGs by location, rent, room type, and amenities. Find the perfect fit for your budget.</p>
          </div>

        </div>
      </div>

      {/* 🔷 Call to Action */}
      <div className="px-10 md:px-16 py-20 relative">
        <div className="relative overflow-hidden rounded-3xl">
          <div className="absolute inset-0 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500"></div>
          <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-black/5"></div>
          
          <div className="relative z-10 text-center px-8 py-16 md:py-24">
            <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">Find Your Perfect Monthly PG Today</h2>
            <p className="text-xl text-white/90 mb-4 max-w-2xl mx-auto">
              Join thousands of students and working professionals who've found their ideal PG accommodations on PG Finder.
            </p>
            <div className="flex gap-4 justify-center flex-wrap mt-10">
              <button
                onClick={() => navigate("/register")}
                className="px-10 py-4 rounded-lg text-indigo-600 font-bold text-lg bg-white hover:shadow-2xl transition transform hover:scale-105"
              >
                Search PGs Now
              </button>
              <button
                onClick={() => navigate("/browse")}
                className="px-10 py-4 rounded-lg border-2 border-white text-white font-bold text-lg hover:bg-white/10 transition"
              >
                Browse Available PGs
              </button>
            </div>
            <p className="text-white/70 mt-8 text-sm">No credit card required. Find your PG in minutes.</p>
          </div>
        </div>
      </div>

    </div>
  );
};

export default Home;