import {useState} from "react";
import {Link, useLocation} from "react-router-dom";
import {supabase} from "../lib/supabase.js";
import Notice from "../components/Notice.jsx";
import {cardClass, errorTextClass, inputClass, labelClass, submitClass} from "../utils/formStyles.js";

function friendlyError(error) {
    if (error.code === "user_already_exists" || error.code === "email_exists") return "This email is already registered. Please log in instead.";
    if (error.code === "weak_password") return `Please choose a stronger password. ${error.message}`;
    if (error.code === "over_email_send_rate_limit") return "Too many confirmation emails were sent. Please wait a while and try again.";
    if (error.code === "over_request_rate_limit") return "Too many attempts. Please wait a few minutes and try again.";
    if (error.code === "email_address_invalid") return "Please use a real email address.";
    if (error.code === "signup_disabled") return "New accounts are switched off at the moment.";
    return `Could not register: ${error.message}`;
}

// Every new account is a customer: the database sets the role (supabase/002_roles.sql).
export default function Register() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [saving, setSaving] = useState(false);
    const [checkEmail, setCheckEmail] = useState(false);
    const location = useLocation();

    async function handleSubmit(e) {
        e.preventDefault();
        setSaving(true);
        setError("");
        const {data, error} = await supabase.auth.signUp({email: email.trim(), password});
        setSaving(false);

        if (error) setError(friendlyError(error));
        // With a session they are signed in already, and GuestRoute sends them on.
        // Without one, Supabase wants them to confirm their email first.
        else if (!data.session) setCheckEmail(true);
    }

    const loginLink = <Link to="/login" state={location.state} className="font-medium text-emerald-700 underline dark:text-emerald-400">Log in</Link>;

    if (checkEmail) {
        return (
            <Notice title="Check your email">
                <p role="status">
                    We sent a confirmation link to <strong className="break-all">{email.trim()}</strong>. Open it to finish creating your account.
                </p>
                {/* For an email that already has an account Supabase sends nothing and, for privacy, doesn't say so. */}
                <p>No email? Look in your spam folder. If you already have an account, use {loginLink} instead.</p>
            </Notice>
        );
    }

    return (
        <main className="flex flex-1 items-center justify-center px-4 py-16">
            <div className={`w-full max-w-sm ${cardClass}`}>
                <h1 className="mb-6 text-center text-2xl font-bold tracking-tight text-slate-900 dark:text-white">Create an account</h1>
                <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                    <div className="flex flex-col gap-1.5">
                        <label htmlFor="email" className={labelClass}>Email</label>
                        <input id="email" type="email" autoComplete="email" required disabled={saving}
                            className={inputClass} value={email} onChange={(e) => setEmail(e.target.value)} />
                    </div>
                    <div className="flex flex-col gap-1.5">
                        <label htmlFor="password" className={labelClass}>Password (at least 6 characters)</label>
                        <input id="password" type="password" autoComplete="new-password" required minLength={6} disabled={saving}
                            className={inputClass} value={password} onChange={(e) => setPassword(e.target.value)} />
                    </div>
                    {error && <p role="alert" className={errorTextClass}>{error}</p>}
                    <button type="submit" disabled={saving} className={submitClass}>
                        {saving ? "Creating account…" : "Register"}
                    </button>
                </form>
                <p className="mt-4 text-center text-sm text-slate-600 dark:text-zinc-400">Already have an account? {loginLink}</p>
            </div>
        </main>
    );
}
