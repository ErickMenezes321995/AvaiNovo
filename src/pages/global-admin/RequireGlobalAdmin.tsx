import React from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../../Context/AuthContext";

const RequireGlobalAdmin = ({ children }: { children: React.ReactNode }) => {
  const { user } = useAuth();
  const role = user?.role?.trim().toLowerCase();
  const scope = typeof user?.access_scope === "string" ? user.access_scope.trim().toUpperCase() : "";

  if (role !== "admin" || scope !== "GLOBAL") {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
};

export default RequireGlobalAdmin;
