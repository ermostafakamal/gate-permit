import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';

export const ChildProtectionWrapper = ({ children }: { children: JSX.Element }) => {
    let location = useLocation();
    const storedUser = localStorage.getItem('authUser');
    console.log(storedUser,'uuuuu')
    const user: any = storedUser ? JSON.parse(storedUser) : null;

    const createUser: any = localStorage.getItem('auth')

    if (!user) {
        // Redirect them to the /login page, but save the current location they were
        // trying to go to when they were redirected. This allows us to send them
        // along to that page after they login, which is a nicer user experience
        // than dropping them off on the home page.
        return <Navigate to="/login" state={{ from: location }} replace />;
    }

    return children;
}