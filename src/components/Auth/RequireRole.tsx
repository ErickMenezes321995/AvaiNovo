import React from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../../Context/AuthContext"; 

interface RequireRoleProps {
  allowedRoles: string[];
  children: React.ReactNode;
}

const RequireRole = ({ allowedRoles, children }: RequireRoleProps) => {
  const { user } = useAuth();

  if (!user) {
    return <Navigate to="/perfil" replace />;
  }

  if (!user.role || !allowedRoles.includes(user.role)) {
  return <Navigate to="/usuarios" replace />;
}

  return <>{children}</>;
};

export default RequireRole;
