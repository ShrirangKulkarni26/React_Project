//Protected Route: any signed-in user may pass

import {Navigate, Outlet, useLocation} from 'react-router-dom';
import {CheckingAccount} from './Notice.jsx';
import {useAuth} from '../context/AuthContext.js';

export default function ProtectedRoute() {
    const {isLoggedIn, loading} = useAuth();
    const location = useLocation();

    if (loading) return <CheckingAccount/>;
    // `from` lets GuestRoute bring them back here after signing in.
    return isLoggedIn ? <Outlet/> : <Navigate to='/login' replace state={{from: location}}/>;
}
