import React from 'react';
import { Navigate } from 'react-router-dom';
import useAuth from 'hooks/useAuth';

const ProtectedRoute = ({ element, requiredPermissions }) => {
    const { state } = useAuth();
    const user = state.user;
    const roles = user?.roles || [];
    const normalizedRoles = roles.map((role) => role.toLowerCase());
    let reqdPermissions = requiredPermissions === undefined ? [] : requiredPermissions;
    const hasPermission = reqdPermissions.length === 0 || reqdPermissions.some((perm) => normalizedRoles.includes(perm.toLowerCase()));
    return hasPermission ? element : <Navigate to="/auth/unauthorized" />;
};

export default ProtectedRoute;
