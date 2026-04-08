import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const AdminRoute = ({ children }) => {
    const { user, isAdmin } = useAuth();

    // If not logged in, redirect to auth.
    if (!user) {
        return <Navigate to="/auth" replace />;
    }

    // If logged in but not an admin, redirect back to home.
    if (!isAdmin) {
        return <Navigate to="/" replace />;
    }

    return children;
};

export default AdminRoute;
