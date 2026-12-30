import {useEffect, useState} from "react";
import {Navigate, Outlet} from "react-router-dom";
import {supabase} from "../lib/supabase.js";
import AdminNotice, {SetupNotice} from "./AdminNotice.jsx";
import LoadError from "./LoadError.jsx";
import SignOutButton from "./SignOutButton.jsx";

// Guards /admin: needs a Supabase session AND a row in the "admins" table.
// This only decides what to show. The real protection is the database's own rules
// (supabase/schema.sql), which refuse inserts from anyone who is not an admin.
export default function AdminRoute() {
    const [userId, setUserId] = useState(undefined);     // undefined = not known yet, null = signed out
    const [check, setCheck] = useState(null);            // {userId, isAdmin, failed} once the check is done
    const [reloadKey, setReloadKey] = useState(0);       // bump it to check again

    // 1. Who is signed in? Supabase calls this once at the start and again on every sign in/out.
    useEffect(() => {
        if (!supabase) return;
        // Only set state in here: awaiting another Supabase call inside this callback can freeze the client.
        const {data} = supabase.auth.onAuthStateChange((event, session) => {
            setUserId(session?.user.id ?? null);
        });
        return () => data.subscription.unsubscribe();
    }, []);

    // 2. Is that user an admin?
    useEffect(() => {
        if (!userId) return;
        let ignore = false;                               // true if the user changed before the answer came

        async function checkAdmin() {
            const {data, error} = await supabase
                .from("admins").select("user_id").eq("user_id", userId).maybeSingle();
            if (!ignore) setCheck({userId, isAdmin: data !== null, failed: error !== null});
        }

        checkAdmin();
        return () => { ignore = true; };
    }, [userId, reloadKey]);

    function handleRetry() {
        setCheck(null);
        setReloadKey((k) => k + 1);
    }

    if (!supabase) return <SetupNotice />;
    if (userId === null) return <Navigate to="/admin/login" replace />;

    // Still waiting, or the last answer was about a different user.
    if (userId === undefined || check?.userId !== userId) {
        return <p role="status" className="px-4 py-16 text-center text-slate-600 dark:text-zinc-400">Checking admin access…</p>;
    }

    if (check.failed) {
        return (
            <AdminNotice title="Something went wrong">
                <LoadError message="We could not check your admin access." onRetry={handleRetry} />
                <SignOutButton />
            </AdminNotice>
        );
    }

    if (!check.isAdmin) {
        return (
            <AdminNotice title="You are not an admin">
                <p>You are signed in, but this account is not allowed to use the admin page.</p>
                <SignOutButton />
            </AdminNotice>
        );
    }

    return <Outlet />;
}
