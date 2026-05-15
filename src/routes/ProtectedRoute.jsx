import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';

import Loader from 'components/Loader';
import useAuth from 'hooks/useAuth';

export default function ProtectedRoute({ element, requiredPermissions = [] }) {
  const location = useLocation();
  const { user, isLoggedIn, isInitialized } = useAuth();

  if (!isInitialized) {
    return <Loader />;
  }

  if (!isLoggedIn || !user) {
    return (
      <Navigate
        to="/login"
        replace
        state={{
          from: `${location.pathname}${location.search}`
        }}
      />
    );
  }

  const roles = Array.isArray(user.roles) ? user.roles : [];
  const normalizedRoles = roles.map((role) => String(role).toLowerCase());

  const hasPermission =
    requiredPermissions.length === 0 ||
    requiredPermissions.some((permission) =>
      normalizedRoles.includes(String(permission).toLowerCase())
    );

  if (!hasPermission) {
    return <Navigate to="/auth/unauthorized" replace />;
  }

  return element;
}