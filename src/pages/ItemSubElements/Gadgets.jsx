import {useEffect, useState} from "react";
import {ItemCard} from "../Itemlist.jsx";
import {categoryThemes} from "./categoryThemes.js";
import {gadgetItems} from "../../catalog/builtInItems.js";
import CategoryHeader from "../../components/CategoryHeader.jsx";
import {useSort} from "../../hooks/useSort.js";
import {sortItems} from "../../utils/sortItems.js";

const API_URL = "https://fakestoreapi.com/products/category/electronics";
// The API returns US dollars; the store shows whole rupees.
const USD_TO_INR = 85;
// Stop waiting for a slow API after this long, so the backup list can show.
const TIMEOUT_MS = 8000;

// Shown when the API cannot be reached. Same shape as toItem() returns.
const backupItems = gadgetItems;

// Turns one API product into the props ItemCard expects.
function toItem(p) {
    const desc = p.description.length > 80 ? `${p.description.slice(0, 80)}…` : p.description;
    return {id: p.id, name: p.title, desc, emoji: "🔌", price: Math.round(p.price * USD_TO_INR)};
}

// Plain async helper: no React state, just "get the gadgets or throw".
async function fetchGadgets(signal) {
    // Cancelled by whichever comes first: the caller's signal or the timeout.
    const res = await fetch(API_URL, {signal: AbortSignal.any([signal, AbortSignal.timeout(TIMEOUT_MS)])});
    if (!res.ok) throw new Error(`HTTP ${res.status}`);   // fetch does not throw on 404/500, so do it here
    const data = await res.json();
    return data.map(toItem);
}

export default function Gadgets() {
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [failed, setFailed] = useState(false);
    const [reloadKey, setReloadKey] = useState(0);        // bump it to fetch again
    const {sort} = useSort();

    useEffect(() => {
        const controller = new AbortController();

        async function load() {
            try {
                const products = await fetchGadgets(controller.signal);
                setItems(products);
            } catch (err) {
                if (err.name === "AbortError") return;     // we cancelled it ourselves; not a real error
                console.error("Gadgets API failed, showing the backup list:", err);
                setFailed(true);
            } finally {
                if (!controller.signal.aborted) setLoading(false);
            }
        }

        load();
        return () => controller.abort();                  // cleanup: cancel if the user leaves or it re-runs
    }, [reloadKey]);

    function handleRetry() {
        setLoading(true);
        setFailed(false);
        setReloadKey((k) => k + 1);                       // the effect re-runs and fetches again
    }

    return(
        <section className="pt-8">
            <CategoryHeader title="Gadgets" dotClass={categoryThemes.gadgets.heading} showSort={!loading} />

            {loading && (
                <p role="status" className="text-slate-600 dark:text-zinc-400">Loading gadgets…</p>
            )}

            {!loading && failed && (
                <div role="status" className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 dark:border-amber-900/50 dark:bg-amber-950/40">
                    <p className="text-sm text-amber-800 dark:text-amber-200">We couldn't load the latest gadgets, so here are some of our regulars.</p>
                    <button
                        type="button"
                        onClick={handleRetry}
                        className="cursor-pointer rounded-lg border border-amber-300 bg-white px-4 py-2 text-sm font-medium text-amber-800 hover:bg-amber-100 dark:border-amber-800 dark:bg-zinc-900 dark:text-amber-200"
                    >
                        Retry
                    </button>
                </div>
            )}

            {!loading && (
                <ul className="grid grid-cols-[repeat(auto-fill,minmax(240px,1fr))] gap-5">
                    {sortItems(failed ? backupItems : items, sort).map((item) => (<ItemCard key={item.id} {...item} theme="gadgets" />))}
                </ul>
            )}
        </section>
    )
}
