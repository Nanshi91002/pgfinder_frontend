import React from "react";
import { Navigate, useLocation } from "react-router-dom";
import { getStoredUserRole } from "../components/admin/landlordData";

const ProtectedRoute = ({ children, allowedRoles }) => {
  const location = useLocation();
  const userId = localStorage.getItem("userId");
  const userRole = getStoredUserRole();

  if (!userId) {
    return <Navigate to="/?login=1" replace state={{ from: location }} />;
  }

  if (Array.isArray(allowedRoles) && allowedRoles.length > 0 && !allowedRoles.includes(userRole)) {
    const fallbackPath = userRole === "admin" ? "/admin" : userRole === "owner" ? "/landlord" : "/user/browse";
    return <Navigate to={fallbackPath} replace />;
  }

  return children;
};

export default ProtectedRoute;

