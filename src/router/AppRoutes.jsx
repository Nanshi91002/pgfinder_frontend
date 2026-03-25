import React from "react";
import { createBrowserRouter, RouterProvider } from "react-router-dom";

import Home from "../pages/HomePage";
import Login from "../components/Login";
import Signup from "../components/Signup";
import UserNavbar from "../components/user/UserNavbar";
import AdminSidebar from "../components/admin/AdminSidebar";
import PGName from "../components/user/PGName";
import Location from "../components/user/Location";
import MyBookings from "../pages/MyBookings";
import Browse from "../pages/Browse";

const router = createBrowserRouter([
  { path: "/", element: <Home /> },
  { path: "/login", element: <Login /> },
  { path: "/signup", element: <Signup /> },
  { path: "/mybookings", element: <MyBookings /> },

  // USER LAYOUT
  {
    path: "/user",
    element: <UserNavbar />,
    children: [
      { index: true, element: <Browse /> },
      { path: "browse", element: <Browse /> },
      { path: "booking", element: <MyBookings /> },
      { path: "pgname", element: <PGName /> },
      { path: "location", element: <Location /> },
    ],
  },

  // ADMIN LAYOUT
  {
    path: "/admin",
    element: <AdminSidebar />,
    children: [
      { path: "booking", element: <MyBookings /> },
    ],
  },

  { path: "*", element: <div>404 Page Not Found</div> },
]);

export default function AppRoutes() {
  return <RouterProvider router={router} />;
}