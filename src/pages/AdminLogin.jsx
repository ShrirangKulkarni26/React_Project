import {useState} from "react";
import {useNavigate} from "react-router-dom";
import {supabase} from "../lib/supabase.js";
import {SetupNotice} from "../components/AdminNotice.jsx";
import {cardClass, errorTextClass, inputClass, labelClass, submitClass} from "../utils/formStyles.js";

// Real login checked by Supabase; separate from the shop's demo login page.
export default function AdminLogin() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [saving, setSaving] = useState(false);
    const navigate = useNavigate();

    async function handleSubmit(e) {
        e.preventDefault();
        setSaving(true);
        setError("");
        const {error} = await supabase.auth.signInWithPassword({email: email.trim(), password});
        setSaving(false);

        if (!error) {
            navigate("/admin", {replace: true});         // AdminRoute then checks the admins table
        } else if (error.code === "invalid_credentials") {
            setError("Wrong email or password.");
        } else {
            setError(`Could not sign in: ${error.message}`);
        }
    }

    if (!supabase) return <SetupNotice />;

    return (
        <main className="flex flex-1 items-center justify-center px-4 py-16">
            <div className={`w-full max-w-sm ${cardClass}`}>
                <h1 className="mb-6 text-center text-2xl font-bold tracking-tight text-slate-900 dark:text-white">Admin login</h1>
                <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                    <div className="flex flex-col gap-1.5">
                        <label htmlFor="admin-email" className={labelClass}>Email</label>
                        <input id="admin-email" type="email" autoComplete="username" required disabled={saving}
                            className={inputClass} value={email} onChange={(e) => setEmail(e.target.value)} />
                    </div>
                    <div className="flex flex-col gap-1.5">
                        <label htmlFor="admin-password" className={labelClass}>Password</label>
                        <input id="admin-password" type="password" autoComplete="current-password" required disabled={saving}
                            className={inputClass} value={password} onChange={(e) => setPassword(e.target.value)} />
                    </div>
                    {error && <p role="alert" className={errorTextClass}>{error}</p>}
                    <button type="submit" disabled={saving} className={submitClass}>
                        {saving ? "Signing in…" : "Sign in"}
                    </button>
                </form>
            </div>
        </main>
    );
}
