import React from 'react';
import { Navigate } from 'react-router-dom';
import useAuth from '../../../hooks/useAuth';

const ProtectedRoute = ({ element, requiredPermissions }) => {
  const { state } = useAuth();
  const user = state.user;
  const roles = user?.roles || [];
  let reqdPermissions = requiredPermissions === undefined ? [] : requiredPermissions;
  const hasPermission = reqdPermissions.every((perm) => roles.includes(perm));
  return hasPermission ? element : <Navigate to="/auth/unauthorized" />;
};

export default ProtectedRoute;
