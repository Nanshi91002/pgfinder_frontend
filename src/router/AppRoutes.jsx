import React from "react";
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import Home from "../pages/HomePage";
import Signup from "../components/Signup";
import UserNavbar from "../components/user/UserNavbar";
import PGName from "../components/user/PGName";
import Location from "../components/user/Location";
import MyBookings from "../pages/MyBookings";
import Browse from "../pages/Browse";
import PgDetails from "../pages/PgDetails";
import UserProfile from "../pages/UserProfile";
import AdminDashboard from "../components/admin/AdminDashboard";
import AdminLayout from "../components/admin/AdminLayout";
import ManagePg from "../components/admin/ManagePg";
import Booking from "../components/admin/Booking";
import AdminPayments from "../components/admin/AdminPayments";
import Reviews from "../components/admin/Reviews";
import AdminUsers from "../components/admin/AdminUsers";
import AdminLandlords from "../components/admin/AdminLandlords";
import AdminControl from "../components/admin/AdminControl";
import AdminReports from "../components/admin/AdminReports";
import ProtectedRoute from "./ProtectedRoute";

const landlordChildren = [
  { index: true, element: <AdminDashboard /> },
  { path: "pg", element: <ManagePg /> },
  { path: "booking", element: <Booking /> },
  { path: "payments", element: <AdminPayments /> },
  { path: "reviews", element: <Reviews /> },
];

const adminChildren = [
  { index: true, element: <AdminDashboard /> },
  { path: "pg", element: <ManagePg /> },
  { path: "users", element: <AdminUsers /> },
  { path: "landlords", element: <AdminLandlords /> },
  { path: "booking", element: <Booking /> },
  { path: "payments", element: <AdminPayments /> },
  { path: "reviews", element: <Reviews /> },
  { path: "reports", element: <AdminReports /> },
  { path: "control", element: <AdminControl /> },
];

const router = createBrowserRouter([
  { path: "/", element: <Home /> },
  { path: "/login", element: <Home forceLoginOpen /> },
  { path: "/signup", element: <Signup /> },
  { path: "/mybookings", element: <ProtectedRoute><MyBookings /></ProtectedRoute> },
  {
    path: "/user",
    element: <ProtectedRoute><UserNavbar /></ProtectedRoute>,
    children: [
      { index: true, element: <Browse /> },
      { path: "browse", element: <Browse /> },
      { path: "booking", element: <MyBookings /> },
      { path: "profile", element: <UserProfile /> },
      { path: "pg/:pgId", element: <PgDetails /> },
      { path: "pgname", element: <PGName /> },
      { path: "location", element: <Location /> },
    ],
  },
  {
    path: "/landlord",
    element: <ProtectedRoute allowedRoles={["owner"]}><AdminLayout /></ProtectedRoute>,
    children: landlordChildren,
  },
  {
    path: "/admin",
    element: <ProtectedRoute allowedRoles={["admin"]}><AdminLayout /></ProtectedRoute>,
    children: adminChildren,
  },
  { path: "*", element: <div>404 Page Not Found</div> },
]);

export default function AppRoutes() {
  return <RouterProvider router={router} />;
}
