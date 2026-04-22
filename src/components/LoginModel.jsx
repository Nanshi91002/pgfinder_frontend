import React, { useMemo, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { setStoredUserRole } from "./admin/landlordData";
import {
  findUserDirectoryEntry,
  getStoredUserProfile,
  getUserPhoneValue,
  saveStoredUserProfile,
  saveUserDirectoryEntry,
} from "./user/userAccountData";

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

const getUserPayload = (response) => response?.data?.data || response?.data?.user || response?.data || {};

const getMeaningfulValue = (...values) =>
  values
    .map((value) => String(value || "").trim())
    .find((value) => value && value.toLowerCase() !== "n/a") || "";

const getUserCity = (user = {}) =>
  getMeaningfulValue(
    user.city,
    user.location,
    user.address?.city,
    user.profile?.city,
    user.userProfile?.city,
    user.currentAddress?.city,
    user.addressInfo?.city
  );

const fetchUserDetails = async (userId, email) => {
  if (!userId && !email) {
    return {};
  }

  if (userId) {
    try {
      const response = await axios.get(`/user/user/${userId}`);
      return getUserPayload(response);
    } catch {
      // Fall back to the collection lookup below.
    }
  }

  try {
    const response = await axios.get("/user/user/");
    const users = Array.isArray(response.data?.data)
      ? response.data.data
      : Array.isArray(response.data)
        ? response.data
        : [];

    return users.find((item) => item?._id === userId || item?.id === userId || item?.email === email) || {};
  } catch {
    return {};
  }
};

const LoginModal = ({ onClose, redirectPath = "/user/browse" }) => {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [resetLoading, setResetLoading] = useState(false);
  const [resetMessage, setResetMessage] = useState("");

  const helperText = useMemo(() => {
    if (redirectPath === "/mybookings") {
      return "Log in to continue to your bookings and manage your stays.";
    }

    if (redirectPath.startsWith("/admin")) {
      return "Log in to continue to your admin workspace and manage the PG Finder platform.";
    }

    if (redirectPath.startsWith("/landlord")) {
      return "Log in to continue to your landlord workspace and manage your properties.";
    }

    if (redirectPath.startsWith("/user")) {
      return "Log in to browse PGs, compare listings, and continue where you left off.";
    }

    return "Log in to continue securely.";
  }, [redirectPath]);

  const handleLogin = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError("");
    setResetMessage("");

    try {
      const response = await axios.post("/user/login", { email, password });
      const loggedInUser = response.data.user || {};
      const currentUserId = loggedInUser?._id;
      const existingProfile = getStoredUserProfile() || {};
      const initialEmail = loggedInUser?.email || email;
      const detailedUser = await fetchUserDetails(currentUserId, initialEmail);
      const role = loggedInUser?.role || detailedUser?.role || localStorage.getItem("pgfinder.userRole") || "user";
      const targetPath = role === "admin"
        ? "/admin"
        : role === "owner"
          ? "/landlord"
          : redirectPath;

      localStorage.setItem("userId", currentUserId);
      setStoredUserRole(role);

      const directoryEntry = findUserDirectoryEntry({
        userId: currentUserId,
        email: initialEmail,
      }).value || {};
      const resolvedEmail =
        existingProfile.email ||
        directoryEntry.userEmail ||
        loggedInUser?.email ||
        detailedUser?.email ||
        email;
      const resolvedFullName =
        `${loggedInUser?.firstName || ""} ${loggedInUser?.lastName || ""}`.trim() ||
        `${detailedUser?.firstName || ""} ${detailedUser?.lastName || ""}`.trim() ||
        loggedInUser?.name ||
        loggedInUser?.fullName ||
        detailedUser?.name ||
        detailedUser?.fullName ||
        directoryEntry.userName ||
        existingProfile.fullName ||
        toDisplayNameFromEmail(resolvedEmail);
      const resolvedPhone = getUserPhoneValue(
        existingProfile.phone,
        loggedInUser?.phone,
        loggedInUser?.mobile,
        loggedInUser?.contact,
        loggedInUser?.contactNumber,
        loggedInUser?.phoneNumber,
        loggedInUser?.mobileNumber,
        detailedUser?.phone,
        detailedUser?.mobile,
        detailedUser?.contact,
        detailedUser?.contactNumber,
        detailedUser?.phoneNumber,
        detailedUser?.mobileNumber,
        directoryEntry.phone
      );
      const resolvedJoinedAt =
        existingProfile.joinedAt ||
        loggedInUser?.createdAt ||
        loggedInUser?.joinedAt ||
        detailedUser?.createdAt ||
        detailedUser?.joinedAt ||
        directoryEntry.joinedAt ||
        new Date().toISOString();

      const profile = saveStoredUserProfile({
        fullName: resolvedFullName,
        email: resolvedEmail,
        phone: resolvedPhone,
        city: getMeaningfulValue(existingProfile.city, getUserCity(loggedInUser), getUserCity(detailedUser), directoryEntry.city),
        role,
        joinedAt: resolvedJoinedAt,
      });

      saveUserDirectoryEntry({
        userId: currentUserId,
        email: profile.email,
        fullName: profile.fullName,
        phone: profile.phone,
        city: profile.city,
        role,
        joinedAt: profile.joinedAt,
        lastActiveAt: new Date().toISOString(),
        status: role === "owner" ? "Approved" : "Active",
      });

      onClose();
      navigate(targetPath, { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || "Login failed. Please check your email and password.");
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async () => {
    if (!email) {
      setError("Enter your email first to reset the password.");
      setResetMessage("");
      return;
    }

    setResetLoading(true);
    setError("");
    setResetMessage("");

    try {
      const response = await axios.post("/user/forgot-password", { email });
      setResetMessage(response.data?.message || "Temporary password sent to your email.");
    } catch (err) {
      setError(err.response?.data?.message || "Could not send reset email.");
    } finally {
      setResetLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 px-4 py-6 backdrop-blur-sm">
      <div className="relative w-full max-w-4xl overflow-hidden rounded-[2rem] bg-white shadow-2xl shadow-slate-900/20 lg:grid lg:grid-cols-[0.95fr_1.05fr]">
        <button type="button" onClick={onClose} className="absolute right-4 top-4 z-10 rounded-full bg-white/90 px-3 py-1 text-sm font-semibold text-slate-600 shadow-sm transition hover:text-slate-900">
          Close
        </button>

        <div className="bg-gradient-to-br from-slate-900 via-indigo-950 to-indigo-700 p-8 text-white lg:p-10">
          <p className="text-sm font-semibold uppercase tracking-[0.35em] text-indigo-200">Welcome back</p>
          <h2 className="mt-4 text-3xl font-bold leading-tight">Login required to continue</h2>
          <p className="mt-4 max-w-md text-sm leading-7 text-slate-200">{helperText}</p>

          <div className="mt-8 space-y-4">
            <div className="rounded-2xl border border-white/10 bg-white/10 p-4">
              <p className="text-sm font-semibold">Why this appears</p>
              <p className="mt-1 text-sm text-slate-200">Home stays public. Browsing, bookings, and account actions now ask for login first.</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/10 p-4">
              <p className="text-sm font-semibold">After login</p>
              <p className="mt-1 text-sm text-slate-200">Admins go to the admin dashboard, landlords go to their panel, and users go back to the page they were opening.</p>
            </div>
          </div>
        </div>

        <div className="p-8 lg:p-10">
          <div className="mx-auto max-w-md">
            <h3 className="text-2xl font-bold text-slate-900">Sign in to PG Finder</h3>
            <p className="mt-2 text-sm text-slate-600">Use your account details to continue.</p>

            <form onSubmit={handleLogin} className="mt-8 space-y-4">
              <label className="block">
                <span className="mb-2 block text-sm font-medium text-slate-700">Email address</span>
                <input type="email" placeholder="you@example.com" className="w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100" value={email} onChange={(event) => setEmail(event.target.value)} required />
              </label>
              <label className="block">
                <span className="mb-2 block text-sm font-medium text-slate-700">Password</span>
                <input type="password" placeholder="Enter your password" className="w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100" value={password} onChange={(event) => setPassword(event.target.value)} required />
              </label>
              <div className="flex justify-end">
                <button type="button" onClick={handleForgotPassword} disabled={resetLoading} className="text-sm font-semibold text-indigo-600 transition hover:text-indigo-700 disabled:cursor-not-allowed disabled:opacity-70">
                  {resetLoading ? "Sending..." : "Forgot password?"}
                </button>
              </div>
              {error ? <div className="rounded-2xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-600">{error}</div> : null}
              {resetMessage ? <div className="rounded-2xl border border-emerald-100 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{resetMessage}</div> : null}
              <button type="submit" disabled={loading} className="w-full rounded-2xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white transition hover:bg-indigo-600 disabled:cursor-not-allowed disabled:opacity-70">
                {loading ? "Signing in..." : "Login and continue"}
              </button>
            </form>

            <p className="mt-5 text-sm text-slate-500">
              Need an account? <button type="button" onClick={() => navigate("/signup")} className="font-semibold text-indigo-600 hover:text-indigo-700">Create one here</button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginModal;

