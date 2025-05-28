// src/components/ProtectedRoute.jsx
import React from 'react';
import { Navigate } from 'react-router-dom';
import useAuth from 'hooks/useAuth';

export default function ProtectedRoute({ element, requiredPermissions = [] }) {
    const { user, isLoggedIn } = useAuth();

    // Not logged in? Redirect to login
    if (!isLoggedIn || !user) {
        return <Navigate to="/login" replace />;
    }

    // Normalize roles
    const roles = user.roles || [];
    const normalizedRoles = roles.map((r) => r.toLowerCase());

    // Check if any required permission matches
    const hasPermission =
        requiredPermissions.length === 0 ||
        requiredPermissions.some((perm) =>
            normalizedRoles.includes(perm.toLowerCase())
        );

    // If not authorized, send to unauthorized page
    return hasPermission ? (
        element
    ) : (
        <Navigate to="/auth/unauthorized" replace />
    );
}
