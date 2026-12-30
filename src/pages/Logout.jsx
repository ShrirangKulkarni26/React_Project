import {useEffect} from "react";
import {Navigate} from "react-router-dom";
import {useAuth} from "../context/AuthContext.js";

// Signs out, then goes to the home page.
// It is a page of its own so that the protected page is left BEFORE the user is signed out.
// Otherwise that page's guard would remember it and send the next person who logs in there.
export default function Logout() {
    const {isLoggedIn, loading, signOut} = useAuth();

    useEffect(() => {
        if (isLoggedIn) signOut();
    }, [isLoggedIn, signOut]);

    if (loading || isLoggedIn) {
        return <p role="status" className="px-4 py-16 text-center text-slate-600 dark:text-zinc-400">Signing out…</p>;
    }
    return <Navigate to="/" replace />;
}
