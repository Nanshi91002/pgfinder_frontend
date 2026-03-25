import axios from "axios";
import React from "react";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

const Signup = () => {
  const { register, handleSubmit } = useForm();
  const navigate = useNavigate();

  const submitHandler = async (data) => {
    console.log("FORM DATA:", data);

    try {
      const res = await axios.post("/user/register", data);

      if (res.status === 201) {
        toast.success("User registered successfully!!!");
        navigate("/login");
      }
    } catch (err) {
      console.log(err.response?.data); // 👈 SEE REAL ERROR
      toast.error("User not registered!!!");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-md p-8 border border-purple-100">
        <h2 className="text-2xl font-bold text-center text-gray-800 mb-8">
          Create Your Account
        </h2>

        <form onSubmit={handleSubmit(submitHandler)}>

          {/* First Name */}
          <div className="mb-4">
            <label className="block text-gray-700 text-sm font-medium mb-2">
              First Name
            </label>
            <input
              {...register("firstName")}
              type="text"
              placeholder="Enter first name"
              className="w-full px-4 py-3 rounded-xl border border-purple-300 focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
          </div>

          {/* Last Name */}
          <div className="mb-4">
            <label className="block text-gray-700 text-sm font-medium mb-2">
              Last Name
            </label>
            <input
              {...register("lastName")}
              type="text"
              placeholder="Enter last name"
              className="w-full px-4 py-3 rounded-xl border border-purple-300 focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
          </div>

          {/* Email */}
          <div className="mb-4">
            <label className="block text-gray-700 text-sm font-medium mb-2">
              Email Address
            </label>
            <input
              {...register("email")}
              type="email"
              placeholder="Enter your email"
              className="w-full px-4 py-3 rounded-xl border border-purple-300 focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
          </div>

          {/* Password */}
          <div className="mb-4">
            <label className="block text-gray-700 text-sm font-medium mb-2">
              Password
            </label>
            <input
              {...register("password")}
              type="password"
              placeholder="Create a password"
              className="w-full px-4 py-3 rounded-xl border border-purple-300 focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
          </div>

          {/* Role */}
          <div className="mb-6">
            <label className="block text-gray-700 text-sm font-medium mb-2">
              Select Role
            </label>
            <select
              {...register("role")}
              className="w-full px-4 py-3 rounded-xl border border-purple-300 focus:outline-none focus:ring-2 focus:ring-purple-500"
            >
              <option value="user">User</option>
              <option value="owner">Landlord</option> {/* ⚠️ FIX */}
              <option value="admin">Admin</option>
            </select>
          </div>

          <button
            type="submit"
            className="w-full bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 text-white py-3 rounded-xl font-medium hover:opacity-90"
          >
            Sign Up
          </button>
        </form>
      </div>
    </div>
  );
};

export default Signup;