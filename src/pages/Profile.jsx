import {useAuth} from "../context/AuthContext.js";

// ProtectedRoute shows this page only when someone is signed in, so `user` is always set here.
export default function Profile() {
    const {user, role} = useAuth();

    return (
        <main className="mx-auto w-full max-w-3xl px-4 py-12 sm:px-6">
            <div className="flex flex-col items-center gap-4 rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm sm:flex-row sm:text-left dark:border-zinc-800 dark:bg-zinc-900">
                <div aria-hidden="true" className="flex size-16 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-2xl font-bold text-emerald-700 uppercase dark:bg-emerald-500/15 dark:text-emerald-300">
                    {user.email[0]}
                </div>
                <div className="min-w-0">
                    <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">Your profile</h1>
                    <p className="mt-1 break-all text-slate-600 dark:text-zinc-400">{user.email}</p>
                    <p className="text-slate-600 dark:text-zinc-400">Role: {role ?? "could not be loaded"}</p>
                </div>
            </div>
        </main>
    )
}
