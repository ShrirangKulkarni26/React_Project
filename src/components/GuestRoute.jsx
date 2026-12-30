import {Navigate, Outlet, useLocation} from "react-router-dom";
import {supabase} from "../lib/supabase.js";
import {CheckingAccount, RoleErrorNotice, SetupNotice} from "./Notice.jsx";
import {useAuth} from "../context/AuthContext.js";

// Wraps /login and /register, the opposite of ProtectedRoute: only signed-out visitors stay.
// The forms just sign in; as soon as that works, this component sends the user on.
export default function GuestRoute() {
    const {isLoggedIn, isAdmin, loading, roleFailed} = useAuth();
    const location = useLocation();
    const from = location.state?.from;                    // the protected page they first asked for

    if (!supabase) return <SetupNotice />;
    if (loading) return <CheckingAccount />;
    if (!isLoggedIn) return <Outlet />;

    if (from) return <Navigate to={from} replace />;
    if (roleFailed) return <RoleErrorNotice />;           // we can't tell which page is theirs
    return <Navigate to={isAdmin ? "/admin" : "/dashboard"} replace />;
}
