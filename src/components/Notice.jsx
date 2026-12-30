import LoadError from "./LoadError.jsx";
import SignOutButton from "./SignOutButton.jsx";
import {useAuth} from "../context/AuthContext.js";
import {cardClass} from "../utils/formStyles.js";

// A centred card for short messages that fill a whole page.
export default function Notice({title, children}) {
    return (
        <main className="flex flex-1 items-center justify-center px-4 py-16">
            <div className={`w-full max-w-md ${cardClass}`}>
                <h1 className="mb-4 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">{title}</h1>
                <div className="flex flex-col items-start gap-4 text-slate-600 dark:text-zinc-400">{children}</div>
            </div>
        </main>
    );
}

// Shown instead of login and register while Supabase has not been set up.
export function SetupNotice() {
    return (
        <Notice title="Accounts are not set up yet">
            <p>
                Create a Supabase project and run <code>supabase/schema.sql</code>,{" "}
                <code>supabase/002_roles.sql</code> and <code>supabase/003_delete_categories.sql</code>,
                in that order, in its SQL editor. Add{" "}
                <code className="break-all">VITE_SUPABASE_URL</code> and{" "}
                <code className="break-all">VITE_SUPABASE_PUBLISHABLE_KEY</code> to your <code>.env</code> file
                (see <code>.env.example</code>) and restart the dev server.
            </p>
        </Notice>
    );
}

// Shown by the route guards while we find out who is signed in.
export function CheckingAccount() {
    return <p role="status" className="px-4 py-16 text-center text-slate-600 dark:text-zinc-400">Checking your account…</p>;
}

// Signed in, but the role could not be loaded.
export function RoleErrorNotice() {
    const {retryRole} = useAuth();
    return (
        <Notice title="Something went wrong">
            <LoadError message="You are signed in, but we could not load your account role." onRetry={retryRole} />
            <SignOutButton />
        </Notice>
    );
}
