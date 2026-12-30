import {useState} from "react";
import {Link, useLocation} from "react-router-dom";
import {supabase} from "../lib/supabase.js";
import {cardClass, errorTextClass, inputClass, labelClass, submitClass} from "../utils/formStyles.js";

function friendlyError(error) {
    if (error.code === "invalid_credentials") return "Wrong email or password.";
    if (error.code === "email_not_confirmed") return "Please confirm your email first: open the link we sent you, then log in.";
    if (error.code === "over_request_rate_limit") return "Too many attempts. Please wait a few minutes and try again.";
    return `Could not log in: ${error.message}`;
}

// One login for customers and admins: the role comes from the database, not from this form.
// After a successful login GuestRoute redirects, so there is no navigate() here.
export default function Login() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [saving, setSaving] = useState(false);
    const location = useLocation();

    async function handleSubmit(e) {
        e.preventDefault();
        setSaving(true);
        setError("");
        const {error} = await supabase.auth.signInWithPassword({email: email.trim(), password});
        if (error) setError(friendlyError(error));
        setSaving(false);
    }

    return (
        <main className="flex flex-1 items-center justify-center px-4 py-16">
            <div className={`w-full max-w-sm ${cardClass}`}>
                <h1 className="mb-6 text-center text-2xl font-bold tracking-tight text-slate-900 dark:text-white">Welcome back</h1>
                <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                    <div className="flex flex-col gap-1.5">
                        <label htmlFor="email" className={labelClass}>Email</label>
                        <input id="email" type="email" autoComplete="email" required disabled={saving}
                            className={inputClass} value={email} onChange={(e) => setEmail(e.target.value)} />
                    </div>
                    <div className="flex flex-col gap-1.5">
                        <label htmlFor="password" className={labelClass}>Password</label>
                        <input id="password" type="password" autoComplete="current-password" required disabled={saving}
                            className={inputClass} value={password} onChange={(e) => setPassword(e.target.value)} />
                    </div>
                    {error && <p role="alert" className={errorTextClass}>{error}</p>}
                    <button type="submit" disabled={saving} className={submitClass}>
                        {saving ? "Logging in…" : "Login"}
                    </button>
                </form>
                <p className="mt-4 text-center text-sm text-slate-600 dark:text-zinc-400">
                    {/* Pass the state on, so the page they wanted is still remembered. */}
                    New here? <Link to="/register" state={location.state} className="font-medium text-emerald-700 underline dark:text-emerald-400">Create an account</Link>
                </p>
            </div>
        </main>
    );
}
