import {Navigate, Outlet, useLocation} from "react-router-dom";
import Notice, {CheckingAccount, RoleErrorNotice} from "./Notice.jsx";
import SignOutButton from "./SignOutButton.jsx";
import {useAuth} from "../context/AuthContext.js";

// Guards /admin: only signed-in users whose role is "admin" may pass.
// This only decides what to show. The real protection is the database's own rules
// (supabase/002_roles.sql), which refuse inserts from anyone who is not an admin.
export default function AdminRoute() {
    const {isLoggedIn, isAdmin, loading, roleFailed} = useAuth();
    const location = useLocation();

    if (loading) return <CheckingAccount />;
    if (!isLoggedIn) return <Navigate to="/login" replace state={{from: location}} />;
    if (roleFailed) return <RoleErrorNotice />;

    if (!isAdmin) {
        return (
            <Notice title="You are not an admin">
                <p>You are signed in, but this account is not allowed to use the admin page.</p>
                <SignOutButton />
            </Notice>
        );
    }

    return <Outlet />;
}
