import React from "react";
import { Navigate } from "react-router-dom";
import useAuth from '../../../hooks/useAuth';

const ProtectedRoute = ({ element, requiredPermissions }) => {
  const { state } = useAuth();
  const user = state.user;
  const roles = user?.roles || [];

  const hasPermission = requiredPermissions.some((perm) =>
    roles.includes(perm)
  );
  console.log(hasPermission);
  return hasPermission ? element : <Navigate to="/auth/unauthorized" />;
};

export default ProtectedRoute;
