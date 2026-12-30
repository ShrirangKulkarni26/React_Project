import {useCallback, useEffect, useState} from "react";
import {supabase} from "../lib/supabase.js";
import {AuthContext} from "./AuthContext.js";

// The one place that knows who is signed in and what their role is.
// Every other component asks useAuth().
export function AuthProvider({children}) {
    // undefined = not known yet, null = signed out, {id, email} = signed in
    const [user, setUser] = useState(supabase ? undefined : null);
    // {userId, role} once loaded; role is null if loading it failed.
    const [roleResult, setRoleResult] = useState(null);
    const [reloadKey, setReloadKey] = useState(0);       // bump it to load the role again

    const userId = user?.id;

    // 1. Who is signed in? Supabase calls this once at the start (it remembers the session after
    //    a page reload), then on every sign in, sign out and token refresh.
    useEffect(() => {
        if (!supabase) return;
        // Only set state in here: calling Supabase again inside this callback can freeze the client.
        const {data} = supabase.auth.onAuthStateChange((event, session) => {
            if (!session) {
                setUser(null);
                setRoleResult(null);                      // forget the role together with the user
                return;
            }
            const {id, email} = session.user;
            // Same person (e.g. a token refresh)? Keep the old object, so nothing re-renders.
            setUser((old) => (old?.id === id && old.email === email ? old : {id, email}));
        });
        return () => data.subscription.unsubscribe();
    }, []);

    // 2. What is their role? The database decides; it lets people read only their own row.
    useEffect(() => {
        if (!userId) return;
        let ignore = false;                               // true if the user changed before the answer came

        async function loadRole() {
            const {data, error} = await supabase
                .from("profiles").select("role").eq("id", userId).maybeSingle();
            if (ignore) return;
            if (error) console.error("Could not load the role:", error.message);
            setRoleResult({userId, role: data?.role ?? null});
        }

        loadRole();
        return () => { ignore = true; };
    }, [userId, reloadKey]);

    function retryRole() {
        setRoleResult(null);
        setReloadKey((k) => k + 1);
    }

    // useCallback keeps this the same function on every render, so the Logout page's effect runs only once.
    // "local" signs out this browser only, not their other devices.
    const signOut = useCallback(() => supabase.auth.signOut({scope: "local"}), []);

    const isLoggedIn = Boolean(user);
    // A role counts only if it was loaded for the user who is signed in right now.
    const roleLoaded = isLoggedIn && roleResult?.userId === user.id;
    const role = roleLoaded ? roleResult.role : null;

    const value = {
        user,
        role,                                             // "customer", "admin" or null (not known)
        isLoggedIn,
        isAdmin: role === "admin",
        loading: user === undefined || (isLoggedIn && !roleLoaded),
        roleFailed: roleLoaded && role === null,
        retryRole,
        signOut,
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
}
