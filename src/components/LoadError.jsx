// Red box with a message and a Retry button (same look as the Gadgets page).
export default function LoadError({message, onRetry}) {
    return (
        <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 dark:border-red-900/50 dark:bg-red-950/40">
            <p className="text-red-700 dark:text-red-300">{message}</p>
            <button
                type="button"
                onClick={onRetry}
                className="mt-3 cursor-pointer rounded-lg border border-red-300 bg-white px-4 py-2 text-sm font-medium text-red-700 hover:bg-red-100 dark:border-red-800 dark:bg-zinc-900 dark:text-red-300"
            >
                Retry
            </button>
        </div>
    );
}
