import {cardClass} from "../utils/formStyles.js";

// A centred card for the short messages on the admin pages.
export default function AdminNotice({title, children}) {
    return (
        <main className="flex flex-1 items-center justify-center px-4 py-16">
            <div className={`w-full max-w-md ${cardClass}`}>
                <h1 className="mb-4 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">{title}</h1>
                <div className="flex flex-col items-start gap-4 text-slate-600 dark:text-zinc-400">{children}</div>
            </div>
        </main>
    );
}

// Shown on the admin pages while Supabase has not been set up.
export function SetupNotice() {
    return (
        <AdminNotice title="Admin is not set up yet">
            <p>
                Create a Supabase project, run <code>supabase/schema.sql</code> in its SQL editor, then add{" "}
                <code className="break-all">VITE_SUPABASE_URL</code> and{" "}
                <code className="break-all">VITE_SUPABASE_PUBLISHABLE_KEY</code> to your <code>.env</code> file
                (see <code>.env.example</code>) and restart the dev server.
            </p>
        </AdminNotice>
    );
}
