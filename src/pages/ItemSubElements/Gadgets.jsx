import {useEffect, useState} from "react";
import {ItemCard} from "../Itemlist.jsx";
import {categoryThemes} from "./categoryThemes.js";

const API_URL = "https://fakestoreapi.com/products/category/electronics";
// The API returns US dollars; the store shows whole rupees.
const USD_TO_INR = 85;

// Turns one API product into the props ItemCard expects.
function toItem(p) {
    const desc = p.description.length > 80 ? `${p.description.slice(0, 80)}…` : p.description;
    return {id: p.id, name: p.title, desc, emoji: "🔌", price: Math.round(p.price * USD_TO_INR)};
}

// Plain async helper: no React state, just "get the gadgets or throw".
async function fetchGadgets(signal) {
    const res = await fetch(API_URL, {signal});
    if (!res.ok) throw new Error(`HTTP ${res.status}`);   // fetch does not throw on 404/500, so do it here
    const data = await res.json();
    return data.map(toItem);
}

export default function Gadgets() {
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [reloadKey, setReloadKey] = useState(0);        // bump it to fetch again

    useEffect(() => {
        const controller = new AbortController();

        async function load() {
            try {
                const products = await fetchGadgets(controller.signal);
                setItems(products);
            } catch (err) {
                if (err.name === "AbortError") return;     // we cancelled it ourselves; not a real error
                setError(err.message);
            } finally {
                if (!controller.signal.aborted) setLoading(false);
            }
        }

        load();
        return () => controller.abort();                  // cleanup: cancel if the user leaves or it re-runs
    }, [reloadKey]);

    function handleRetry() {
        setLoading(true);
        setError(null);
        setReloadKey((k) => k + 1);                       // the effect re-runs and fetches again
    }

    return(
        <section className="pt-8">
            <h2 className="mb-5 flex items-center gap-2.5 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                <span className={`h-3 w-3 shrink-0 rounded-full ${categoryThemes.gadgets.heading}`} aria-hidden="true" />
                Gadgets</h2>

            {loading && (
                <p role="status" className="text-slate-600 dark:text-zinc-400">Loading gadgets…</p>
            )}

            {!loading && error && (
                <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 dark:border-red-900/50 dark:bg-red-950/40">
                    <p className="text-red-700 dark:text-red-300">{error}</p>
                    <button
                        onClick={handleRetry}
                        className="mt-3 cursor-pointer rounded-lg border border-red-300 bg-white px-4 py-2 text-sm font-medium text-red-700 hover:bg-red-100 dark:border-red-800 dark:bg-zinc-900 dark:text-red-300"
                    >
                        Retry
                    </button>
                </div>
            )}

            {!loading && !error && (
                <ul className="grid grid-cols-[repeat(auto-fill,minmax(240px,1fr))] gap-5">
                    {items.map((item) => (<ItemCard key={item.id} {...item} theme="gadgets" />))}
                </ul>
            )}
        </section>
    )
}
