import React, { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import LoginModal from "../components/LoginModel";

const highlights = [
  { value: "2k+", label: "verified PG options" },
  { value: "24/7", label: "support for bookings" },
  { value: "Zero", label: "brokerage on direct listings" },
];

const steps = [
  {
    title: "Search smart",
    text: "Explore city-wise PGs with clean filters for budget, room type, and essentials.",
  },
  {
    title: "Compare faster",
    text: "Review rent, facilities, occupancy, and availability without opening ten tabs.",
  },
  {
    title: "Book with clarity",
    text: "Log in once and continue directly to browsing, booking, or managing your stay.",
  },
];

const Home = ({ forceLoginOpen = false }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const [showLogin, setShowLogin] = useState(forceLoginOpen || searchParams.get("login") === "1");

  const pendingPath = useMemo(
    () => location.state?.from?.pathname || "/user/browse",
    [location.state]
  );

  useEffect(() => {
    if (forceLoginOpen || searchParams.get("login") === "1") {
      setShowLogin(true);
    }
  }, [forceLoginOpen, searchParams]);

  const closeLogin = () => {
    setShowLogin(false);
    navigate("/", { replace: true });
  };

  const goTo = (path) => navigate(path);

  const handleProtectedNavigation = (path) => {
    if (localStorage.getItem("userId")) {
      navigate(path);
      return;
    }

    setShowLogin(true);
    navigate("/?login=1", {
      replace: location.pathname === "/",
      state: { from: { pathname: path } },
    });
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <div className="absolute inset-x-0 top-0 -z-10 h-[34rem] bg-[radial-gradient(circle_at_top,_rgba(99,102,241,0.18),_transparent_38%),radial-gradient(circle_at_top_right,_rgba(236,72,153,0.14),_transparent_32%),linear-gradient(to_bottom,_#ffffff,_#f8fafc)]" />

      <header className="sticky top-0 z-40 border-b border-white/70 bg-white/80 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4 lg:px-10">
          <button
            type="button"
            onClick={() => goTo("/")}
            className="text-left"
          >
            <span className="block text-xs font-semibold uppercase tracking-[0.35em] text-indigo-500">
              PG Finder
            </span>
            <span className="block text-lg font-bold text-slate-900">Find the right stay, faster</span>
          </button>

          <nav className="hidden items-center gap-7 text-sm font-medium text-slate-600 md:flex">
            <button type="button" onClick={() => goTo("/")} className="transition hover:text-indigo-600">
              Home
            </button>
            <button
              type="button"
              onClick={() => handleProtectedNavigation("/user/browse")}
              className="transition hover:text-indigo-600"
            >
              Browse PGs
            </button>
            <button
              type="button"
              onClick={() => handleProtectedNavigation("/mybookings")}
              className="transition hover:text-indigo-600"
            >
              My Bookings
            </button>
            <button type="button" onClick={() => goTo("/signup")} className="transition hover:text-indigo-600">
              Post PG
            </button>
          </nav>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setShowLogin(true)}
              className="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-indigo-200 hover:text-indigo-600"
            >
              Login
            </button>
            <button
              type="button"
              onClick={() => goTo("/signup")}
              className="rounded-full bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-600"
            >
              Sign Up
            </button>
          </div>
        </div>
      </header>

      <main>
        <section className="mx-auto grid max-w-7xl gap-14 px-6 pb-16 pt-14 lg:grid-cols-[1.15fr_0.85fr] lg:px-10 lg:pt-20">
          <div className="max-w-3xl">
            <span className="inline-flex rounded-full border border-indigo-200 bg-white px-4 py-1 text-sm font-medium text-indigo-600 shadow-sm">
              Home stays, student PGs, and professional rooms in one place
            </span>
            <h1 className="mt-6 text-5xl font-black leading-tight tracking-tight text-slate-900 md:text-6xl">
              The homepage stays open. The rest starts after a quick login.
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-600">
              Browse verified PG listings, compare monthly rent, and continue to bookings with a smoother login-first flow.
              If someone tries to move beyond home without signing in, we now show login right away in a clean modal.
            </p>

            <div className="mt-8 flex flex-wrap gap-4">
              <button
                type="button"
                onClick={() => handleProtectedNavigation("/user/browse")}
                className="rounded-full bg-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-200 transition hover:bg-indigo-700"
              >
                Browse PGs
              </button>
              <button
                type="button"
                onClick={() => goTo("/signup")}
                className="rounded-full border border-slate-300 px-6 py-3 text-sm font-semibold text-slate-700 transition hover:border-slate-900 hover:text-slate-900"
              >
                Create Account
              </button>
            </div>

            <div className="mt-10 grid gap-4 sm:grid-cols-3">
              {highlights.map((item) => (
                <div key={item.label} className="rounded-3xl border border-white bg-white/90 p-5 shadow-sm">
                  <p className="text-2xl font-bold text-slate-900">{item.value}</p>
                  <p className="mt-1 text-sm text-slate-600">{item.label}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="relative">
            <div className="absolute inset-0 rounded-[2rem] bg-gradient-to-br from-indigo-500/20 via-white to-pink-500/20 blur-2xl" />
            <div className="relative overflow-hidden rounded-[2rem] border border-white/70 bg-white p-5 shadow-2xl shadow-slate-200">
              <img
                src="https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=1200&q=80"
                alt="Bright PG room interior"
                className="h-[24rem] w-full rounded-[1.5rem] object-cover"
              />
              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                <div className="rounded-2xl bg-slate-900 p-4 text-white">
                  <p className="text-sm text-white/70">Quick access</p>
                  <p className="mt-1 text-lg font-semibold">Login modal opens on protected actions</p>
                </div>
                <div className="rounded-2xl bg-amber-50 p-4 text-slate-900">
                  <p className="text-sm text-amber-700">Designed for clarity</p>
                  <p className="mt-1 text-lg font-semibold">Cleaner CTA, fewer dead-end routes</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-6 pb-16 lg:px-10">
          <div className="grid gap-6 rounded-[2rem] bg-slate-900 px-6 py-8 text-white lg:grid-cols-3 lg:px-8">
            {steps.map((step, index) => (
              <div key={step.title} className="rounded-[1.5rem] border border-white/10 bg-white/5 p-6">
                <p className="text-sm font-semibold uppercase tracking-[0.3em] text-indigo-200">0{index + 1}</p>
                <h2 className="mt-3 text-2xl font-bold">{step.title}</h2>
                <p className="mt-3 text-sm leading-7 text-slate-300">{step.text}</p>
              </div>
            ))}
          </div>
        </section>
      </main>

      {showLogin && (
        <LoginModal
          onClose={closeLogin}
          redirectPath={pendingPath}
        />
      )}
    </div>
  );
};

export default Home;
