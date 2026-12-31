import {useEffect, useMemo, useRef, useState} from "react";
import {useDispatch, useSelector} from "react-redux";
import {useNavigate} from "react-router-dom";
import {useAllItems} from "../catalog/useAllItems.js";
import {addToCart, removeFromCart} from "../cartReducer/CartSlice.jsx";
import {formatPrice} from "../utils/formatPrice.js";
import WishlistButton from "./WishlistButton.jsx";

// Shared search bar, used on the Dashboard and the Items page.
// As you type, it lists every item whose name contains those characters
// (upper or lower case). Each result can be added to the cart from the list,
// or saved to the wishlist (heart), and clicking the result opens its category page.
//
// Props (all optional):
//   items       – list to search. Defaults to every item in the store (useAllItems).
//   onSelect    – called with the picked item. Defaults to opening /items/<category>.
//   placeholder – text shown in the empty box.
//   className   – extra classes for the outer wrapper (width, margins).
//
// Keyboard: ↑/↓ move through results, Enter opens one, Escape clears the box,
// Tab reaches each result's Add button.

const focusRing = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-500";

// Wraps the typed characters in <mark> so they stand out in a result's name.
function highlight(name, text) {
    const start = name.toLowerCase().indexOf(text);
    if (start === -1) return name;
    const end = start + text.length;
    return (
        <>
            {name.slice(0, start)}
            <mark className="rounded-sm bg-yellow-200 px-0.5 text-inherit dark:bg-yellow-500/40">{name.slice(start, end)}</mark>
            {name.slice(end)}
        </>
    );
}

// One result: the item (click to open its page) and an Add/Remove cart button.
// Reads the cart from the store, the same way ItemCard does, so they always agree.
function ResultRow({item, text, active, onOpen, onHover}) {
    const dispatch = useDispatch();
    const inCart = useSelector((state) => state.cart.cartItems.some((c) => c.name === item.name));

    function toggleCart() {
        if (inCart) {
            dispatch(removeFromCart({name: item.name}));
        } else {
            const {id, name, desc, emoji, price} = item;
            dispatch(addToCart({id, name, desc, emoji, price}));
        }
    }

    return (
        <li
            onPointerMove={onHover}
            className={`flex items-center gap-3 px-3 py-2 ${active ? "bg-emerald-50 dark:bg-emerald-500/10" : ""}`}
        >
            <button
                type="button"
                onClick={onOpen}
                aria-label={`View ${item.name}${item.categoryName ? ` in ${item.categoryName}` : ""}, ${formatPrice(item.price)}`}
                className={`flex min-w-0 flex-1 cursor-pointer items-center gap-3 rounded-lg p-1 text-left ${focusRing}`}
            >
                <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-slate-50 text-2xl dark:bg-zinc-800" aria-hidden="true">
                    {item.emoji}
                </span>
                <span className="min-w-0 flex-1">
                    <span className="block truncate font-medium text-slate-900 dark:text-white">{highlight(String(item.name), text)}</span>
                    <span className="block truncate text-xs text-slate-500 dark:text-zinc-400">
                        {item.categoryName ? `${item.categoryName} · ` : ""}{formatPrice(item.price)}
                    </span>
                </span>
            </button>
            <WishlistButton item={item} size="sm" />
            <button
                type="button"
                onClick={toggleCart}
                aria-label={inCart ? `Remove ${item.name} from cart` : `Add ${item.name} to cart`}
                className={`shrink-0 cursor-pointer rounded-full px-3.5 py-1.5 text-sm font-medium motion-safe:transition ${focusRing} ${
                    inCart
                        ? "border border-emerald-600 bg-white text-emerald-700 hover:bg-emerald-50 dark:border-emerald-500 dark:bg-zinc-900 dark:text-emerald-300 dark:hover:bg-emerald-500/10"
                        : "bg-emerald-600 text-white hover:bg-emerald-700"
                }`}
            >
                {inCart ? "✓ Remove" : "Add to cart"}
            </button>
        </li>
    );
}

export default function SearchBar({items, onSelect, placeholder = "Search items...", className = ""}) {
    const allItems = useAllItems();
    const source = items ?? allItems;
    const navigate = useNavigate();

    const [query, setQuery] = useState("");
    const [open, setOpen] = useState(false);
    const [active, setActive] = useState(0);   // index of the highlighted result
    const wrapperRef = useRef(null);

    const text = query.trim().toLowerCase();
    const results = useMemo(
        () => (text ? source.filter((item) => String(item.name ?? "").toLowerCase().includes(text)) : []),
        [source, text]
    );
    const showList = open && text !== "";

    // Close the list when the user clicks anywhere outside the search bar.
    useEffect(() => {
        function handlePointerDown(e) {
            if (!wrapperRef.current?.contains(e.target)) setOpen(false);
        }
        document.addEventListener("pointerdown", handlePointerDown);
        return () => document.removeEventListener("pointerdown", handlePointerDown);
    }, []);

    // Close it too when keyboard focus leaves the search bar (Tab past the last button).
    function handleBlur(e) {
        if (!wrapperRef.current?.contains(e.relatedTarget)) setOpen(false);
    }

    function openItem(item) {
        if (onSelect) onSelect(item);
        else navigate(`/items/${item.category}`);
        setQuery("");
        setOpen(false);
    }

    function handleChange(e) {
        setQuery(e.target.value);
        setActive(0);
        setOpen(true);
    }

    function handleKeyDown(e) {
        if (e.key === "Escape") {
            setQuery("");
            setOpen(false);
        } else if (e.key === "ArrowDown" && results.length > 0) {
            e.preventDefault();
            setOpen(true);
            setActive((i) => (i + 1) % results.length);
        } else if (e.key === "ArrowUp" && results.length > 0) {
            e.preventDefault();
            setActive((i) => (i - 1 + results.length) % results.length);
        } else if (e.key === "Enter" && showList && results[active]) {
            e.preventDefault();
            openItem(results[active]);
        }
    }

    return (
        <div ref={wrapperRef} onBlur={handleBlur} className={`relative w-full max-w-xl ${className}`}>
            <svg
                aria-hidden="true"
                viewBox="0 0 20 20"
                fill="currentColor"
                className="pointer-events-none absolute top-1/2 left-3.5 size-5 -translate-y-1/2 text-slate-400 dark:text-zinc-500"
            >
                <path fillRule="evenodd" d="M9 3.5a5.5 5.5 0 1 0 3.47 9.77l3.63 3.63a.75.75 0 1 0 1.06-1.06l-3.63-3.63A5.5 5.5 0 0 0 9 3.5ZM5 9a4 4 0 1 1 8 0 4 4 0 0 1-8 0Z" clipRule="evenodd" />
            </svg>
            <input
                type="search"
                aria-label="Search items"
                autoComplete="off"
                value={query}
                onChange={handleChange}
                onFocus={() => setOpen(true)}
                onKeyDown={handleKeyDown}
                placeholder={placeholder}
                className="w-full rounded-full border border-slate-300 bg-white py-2.5 pr-4 pl-11 text-slate-900 shadow-xs placeholder:text-slate-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-500 dark:border-zinc-700 dark:bg-zinc-900 dark:text-white dark:placeholder:text-zinc-500"
            />

            {showList && (
                <div className="absolute z-20 mt-2 w-full overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-lg dark:border-zinc-800 dark:bg-zinc-900 dark:shadow-black/40">
                    <p className="sr-only" aria-live="polite">
                        {results.length === 0 ? "No items match" : `${results.length} ${results.length === 1 ? "item" : "items"} found`}
                    </p>
                    {results.length === 0 ? (
                        <p className="px-4 py-3 text-sm text-slate-500 dark:text-zinc-400">No items match "{query.trim()}"</p>
                    ) : (
                        <ul aria-label="Search results" className="max-h-96 overflow-y-auto py-1">
                            {results.map((item, i) => (
                                <ResultRow
                                    key={item.key}
                                    item={item}
                                    text={text}
                                    active={i === active}
                                    onOpen={() => openItem(item)}
                                    onHover={() => setActive(i)}
                                />
                            ))}
                        </ul>
                    )}
                </div>
            )}
        </div>
    );
}
