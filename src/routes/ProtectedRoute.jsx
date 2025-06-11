
import React from 'react';
import { Navigate } from 'react-router-dom';
import useAuth from 'hooks/useAuth';

export default function ProtectedRoute({ element, requiredPermissions = [] }) {
    const { user, isLoggedIn } = useAuth();


    if (!isLoggedIn || !user) {
        return <Navigate to="/login" replace />;
    }


    const roles = user.roles || [];
    const normalizedRoles = roles.map((r) => r.toLowerCase());


    const hasPermission =
        requiredPermissions.length === 0 ||
        requiredPermissions.some((perm) =>
            normalizedRoles.includes(perm.toLowerCase())
        );


    return hasPermission ? (
        element
    ) : (
        <Navigate to="/auth/unauthorized" replace />
    );
}
