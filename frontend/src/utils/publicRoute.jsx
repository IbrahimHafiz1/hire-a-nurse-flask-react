import React from "react";
import { Navigate } from "react-router-dom";

export default function PublicRoute({ children }) {
  const token = localStorage.getItem("token");
  const role = localStorage.getItem("userRole");

  // If logged in → redirect to correct dashboard
  if (token && role) {
    if (role === "nurse") return <Navigate to="/nurse/dashboard" replace />;
    if (role === "patient") return <Navigate to="/patient/dashboard" replace />;
  }

  // If not logged in → allow page
  return children;
}
