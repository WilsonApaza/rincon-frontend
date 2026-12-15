import React from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/Auth.context.jsx';
export default function Protected({ personal = false, permission, children }) {
    const { user, can } = useAuth(), loc = useLocation();
    if (!user)
        return <Navigate to={personal ? '/personal/login' : '/login'} state={{ next: loc.pathname + loc.search }} replace/>;
    if (personal ? user.rol === 'cliente' : user.rol !== 'cliente')
        return <Navigate to={personal ? '/' : '/panel/dashboard'} replace/>;
    if (permission && !can(permission))
        return <Navigate to="/panel/dashboard" replace/>;
    return children || <Outlet />;
}
