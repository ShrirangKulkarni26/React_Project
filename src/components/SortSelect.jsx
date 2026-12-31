import {useId} from "react";
import {useSort} from "../hooks/useSort.js";
import {SORT_OPTIONS} from "../utils/sortItems.js";

// "Sort by" dropdown. Reads and writes ?sort= in the URL through useSort(),
// so the category page that shows it re-renders with the new order.
export default function SortSelect({className = ""}) {
    const {sort, setSort} = useSort();
    const id = useId();

    return (
        <div className={`flex items-center gap-2 ${className}`}>
            <label htmlFor={id} className="text-sm font-medium whitespace-nowrap text-slate-600 dark:text-zinc-400">
                Sort by
            </label>
            <select
                id={id}
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                className="cursor-pointer rounded-lg border border-slate-300 bg-white py-1.5 pr-8 pl-3 text-sm text-slate-900 shadow-xs focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-500 dark:border-zinc-700 dark:bg-zinc-900 dark:text-white"
            >
                {SORT_OPTIONS.map((o) => (
                    <option key={o.value} value={o.value}>{o.label}</option>
                ))}
            </select>
        </div>
    );
}
