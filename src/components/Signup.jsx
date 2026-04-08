import axios from "axios";
import React from "react";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { setStoredUserRole } from "./admin/landlordData";
import { saveStoredUserProfile } from "./user/userAccountData";

const perks = [
  "Browse verified PGs and compare options faster",
  "Track bookings and manage your stay in one place",
  "List your property if you are an owner or admin",
];

const toDisplayNameFromEmail = (email) => {
  const normalized = String(email || "").trim();
  if (!normalized) {
    return "User";
  }

  const localPart = normalized.split("@")[0] || normalized;
  return localPart
    .split(/[._-]+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ") || "User";
};

const Signup = () => {
  const { register, handleSubmit } = useForm();
  const navigate = useNavigate();

  const submitHandler = async (data) => {
    try {
      const res = await axios.post("/user/register", data);

      if (res.status === 201) {
        const createdUser = res.data?.user || res.data?.data;
        const createdUserId = createdUser?._id || res.data?.userId || res.data?.data?._id || res.data?._id;
        const resolvedRole = createdUser?.role || data.role || "user";

        if (createdUserId) {
          localStorage.setItem("userId", createdUserId);
        }

        setStoredUserRole(resolvedRole);
        const profile = saveStoredUserProfile({
          fullName: `${data.firstName || ""} ${data.lastName || ""}`.trim(),
          email: data.email || "",
          phone: data.phone || "",
          city: data.city || "",
          role: resolvedRole,
          joinedAt: createdUser?.createdAt || new Date().toISOString(),
        });
        if (createdUserId) {
          const userDirectory = JSON.parse(localStorage.getItem("pgfinder.userDirectory") || "{}");
          localStorage.setItem(
            "pgfinder.userDirectory",
            JSON.stringify({
              ...userDirectory,
              [createdUserId]: {
                userName: profile.fullName || toDisplayNameFromEmail(profile.email),
                userEmail: profile.email || "N/A",
              },
            })
          );
        }

        toast.success("User registered successfully!!!");

        if (resolvedRole === "admin") {
          navigate("/admin", { replace: true });
          return;
        }

        if (resolvedRole === "owner") {
          navigate("/landlord", { replace: true });
          return;
        }

        navigate("/user/browse", { replace: true });
      }
    } catch (err) {
      console.log(err.response?.data || err);
      const errorMessage =
        err.response?.data?.message ||
        err.response?.data?.error ||
        err.response?.data?.msg ||
        "User not registered!!!";
      toast.error(errorMessage);
    }
  };

  return (
    <div className="relative isolate min-h-screen bg-slate-50 px-4 py-8 text-slate-900 lg:px-8 lg:py-12">
      <div className="absolute inset-x-0 top-0 -z-10 h-[34rem] bg-[radial-gradient(circle_at_top,_rgba(99,102,241,0.18),_transparent_38%),radial-gradient(circle_at_top_right,_rgba(236,72,153,0.14),_transparent_32%),linear-gradient(to_bottom,_#ffffff,_#f8fafc)]" />
      <div className="mx-auto grid max-w-6xl overflow-hidden rounded-[2rem] bg-white shadow-2xl shadow-slate-200 lg:grid-cols-[0.95fr_1.05fr]">
        <div className="bg-gradient-to-br from-slate-900 via-indigo-950 to-indigo-700 p-8 text-white lg:p-10">
          <p className="text-sm font-semibold uppercase tracking-[0.35em] text-indigo-200">Create account</p>
          <h1 className="mt-4 text-3xl font-bold leading-tight">Start your PG Finder journey</h1>
          <p className="mt-4 max-w-md text-sm leading-7 text-slate-200">
            Sign up once to unlock browsing, bookings, and a dedicated landlord workspace when you register as an owner.
          </p>

          <div className="mt-8 space-y-4">
            {perks.map((perk) => (
              <div key={perk} className="rounded-2xl border border-white/10 bg-white/10 p-4">
                <p className="text-sm text-slate-100">{perk}</p>
              </div>
            ))}
          </div>

          <div className="mt-8 rounded-2xl border border-white/10 bg-white/10 p-5">
            <p className="text-sm font-semibold">Already registered?</p>
            <p className="mt-1 text-sm text-slate-200">Use login to continue directly to your user or landlord panel.</p>
            <button
              type="button"
              onClick={() => navigate("/login")}
              className="mt-4 rounded-full bg-white px-5 py-2 text-sm font-semibold text-slate-900 transition hover:bg-slate-100"
            >
              Go to Login
            </button>
          </div>
        </div>

        <div className="p-8 lg:p-10">
          <div className="mx-auto max-w-md">
            <h2 className="text-2xl font-bold text-slate-900">Create your PG Finder account</h2>
            <p className="mt-2 text-sm text-slate-600">Choose landlord if you want immediate access to the landlord dashboard after signup.</p>

            <form onSubmit={handleSubmit(submitHandler)} className="mt-8 space-y-4">
              <label className="block">
                <span className="mb-2 block text-sm font-medium text-slate-700">First name</span>
                <input {...register("firstName")} type="text" placeholder="Enter first name" className="w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100" />
              </label>
              <label className="block">
                <span className="mb-2 block text-sm font-medium text-slate-700">Last name</span>
                <input {...register("lastName")} type="text" placeholder="Enter last name" className="w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100" />
              </label>
              <label className="block">
                <span className="mb-2 block text-sm font-medium text-slate-700">Email address</span>
                <input {...register("email")} type="email" placeholder="you@example.com" className="w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100" />
              </label>
              <label className="block">
                <span className="mb-2 block text-sm font-medium text-slate-700">Password</span>
                <input {...register("password")} type="password" placeholder="Create a password" className="w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100" />
              </label>
              <label className="block">
                <span className="mb-2 block text-sm font-medium text-slate-700">Select role</span>
                <select {...register("role")} className="w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100">
                  <option value="user">User</option>
                  <option value="owner">Landlord</option>
                  <option value="admin">Admin</option>
                </select>
              </label>
              <button type="submit" className="w-full rounded-2xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white transition hover:bg-indigo-600">
                Create Account
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Signup;


