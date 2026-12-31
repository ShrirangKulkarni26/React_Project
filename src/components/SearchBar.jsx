import {useEffect, useMemo, useRef, useState} from "react";
import {useNavigate} from "react-router-dom";
import {useAllItems} from "../catalog/useAllItems.js";
import {formatPrice} from "../utils/formatPrice.js";
import {classifyImage} from "../imageSearch/classifyImage.js";
import {bestGuess, findPhotoMatches} from "../imageSearch/photoMatches.js";
import WishlistButton from "./WishlistButton.jsx";
import CartControl from "./CartControl.jsx";

// Shared search bar, used on the Dashboard and the Items page.
// As you type, it lists every item whose name contains those characters
// (upper or lower case). Each result can be added to the cart (with a - n + quantity stepper)
// or saved to the wishlist (heart), and clicking the result opens its category page.
//
// Photo search: the camera button lets the customer pick or take a photo. An image model
// (see imageSearch/) recognises it, e.g. "running shoe", and the list shows matching items.
//
// Props (all optional):
//   items       – list to search. Defaults to every item in the store (useAllItems).
//   onSelect    – called with the picked item. Defaults to opening /items/<category>.
//   placeholder – text shown in the empty box.
//   className   – extra classes for the outer wrapper (width, margins).
//
// Keyboard: ↑/↓ move through results, Enter opens one, Escape clears the box
// (and any photo search), Tab reaches the camera button and each result's buttons.

const focusRing = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-500";

// Wraps the typed characters in <mark> so they stand out in a result's name.
function highlight(name, text) {
    if (!text) return name;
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

// One result: the item (click to open its page), a wishlist heart, and
// "Add to cart" that becomes a - n + quantity stepper once the item is in the cart.
function ResultRow({item, text, active, onOpen, onHover}) {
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
            <CartControl item={item} size="sm" />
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
    const fileInputRef = useRef(null);

    // Photo search state.
    //   photo:  {label, names, guess, preview} after a photo found items, else null
    //   status: "idle" | "loading" | "error";  photoError: message for "error"
    const [photo, setPhoto] = useState(null);
    const [status, setStatus] = useState("idle");
    const [photoError, setPhotoError] = useState("");

    const text = query.trim().toLowerCase();
    const results = useMemo(() => {
        // A photo search shows exactly the items it matched, until the customer types.
        if (photo) {
            const wanted = new Set(photo.names);
            return source.filter((item) => wanted.has(item.name));
        }
        return text ? source.filter((item) => String(item.name ?? "").toLowerCase().includes(text)) : [];
    }, [source, text, photo]);
    const showList = open && (text !== "" || status !== "idle");

    // Close the list when the user clicks anywhere outside the search bar.
    useEffect(() => {
        function handlePointerDown(e) {
            if (!wrapperRef.current?.contains(e.target)) setOpen(false);
        }
        document.addEventListener("pointerdown", handlePointerDown);
        return () => document.removeEventListener("pointerdown", handlePointerDown);
    }, []);

    // Free the photo preview's memory when it is replaced or the search bar goes away.
    useEffect(() => () => photo?.preview && URL.revokeObjectURL(photo.preview), [photo]);

    // Close it too when keyboard focus leaves the search bar (Tab past the last button).
    function handleBlur(e) {
        if (!wrapperRef.current?.contains(e.relatedTarget)) setOpen(false);
    }

    function clearPhoto() {
        setPhoto(null);
        setStatus("idle");
        setPhotoError("");
    }

    function openItem(item) {
        if (onSelect) onSelect(item);
        else navigate(`/items/${item.category}`);
        setQuery("");
        clearPhoto();
        setOpen(false);
    }

    function handleChange(e) {
        setQuery(e.target.value);
        clearPhoto();                               // typing replaces a photo search
        setActive(0);
        setOpen(true);
    }

    // Runs when the customer picks or takes a photo.
    async function handlePhoto(e) {
        const file = e.target.files?.[0];
        e.target.value = "";                        // so choosing the same photo again still fires
        if (!file) return;

        setPhoto(null);
        setPhotoError("");
        setStatus("loading");
        setQuery("");
        setActive(0);
        setOpen(true);

        try {
            const predictions = await classifyImage(file);
            const match = findPhotoMatches(predictions, source);
            if (match) {
                setPhoto({...match, preview: URL.createObjectURL(file)});
                setQuery(match.label);
                setStatus("idle");
            } else {
                const saw = bestGuess(predictions);
                setPhotoError(
                    saw
                        ? `This looks like "${saw}", which we don't sell yet. Try another photo or type what you're looking for.`
                        : "We couldn't recognise this photo. Try another one or type what you're looking for."
                );
                setStatus("error");
            }
        } catch (err) {
            setPhotoError(err.message);
            setStatus("error");
        }
    }

    function handleKeyDown(e) {
        if (e.key === "Escape") {
            setQuery("");
            clearPhoto();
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
            {/* Magnifying glass, or a small spinner while a photo is being recognised. */}
            {status === "loading" ? (
                <span
                    aria-hidden="true"
                    data-testid="photo-spinner"
                    className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 animate-spin rounded-full border-2 border-emerald-600/25 border-t-emerald-600 motion-reduce:animate-[spin_1.5s_linear_infinite] dark:border-emerald-400/25 dark:border-t-emerald-400"
                />
            ) : (
                <svg
                    aria-hidden="true"
                    viewBox="0 0 20 20"
                    fill="currentColor"
                    className="pointer-events-none absolute top-1/2 left-3.5 size-5 -translate-y-1/2 text-slate-400 dark:text-zinc-500"
                >
                    <path fillRule="evenodd" d="M9 3.5a5.5 5.5 0 1 0 3.47 9.77l3.63 3.63a.75.75 0 1 0 1.06-1.06l-3.63-3.63A5.5 5.5 0 0 0 9 3.5ZM5 9a4 4 0 1 1 8 0 4 4 0 0 1-8 0Z" clipRule="evenodd" />
                </svg>
            )}
            <input
                type="search"
                aria-label="Search items"
                aria-busy={status === "loading"}
                autoComplete="off"
                value={query}
                onChange={handleChange}
                onFocus={() => setOpen(true)}
                onKeyDown={handleKeyDown}
                placeholder={placeholder}
                className="w-full rounded-full border border-slate-300 bg-white py-2.5 pr-12 pl-11 text-slate-900 shadow-xs placeholder:text-slate-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-500 dark:border-zinc-700 dark:bg-zinc-900 dark:text-white dark:placeholder:text-zinc-500"
            />

            {/* Photo search: opens the file picker (on phones it also offers the camera). */}
            <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={status === "loading"}
                aria-label="Search by photo"
                title="Search by photo"
                className={`absolute top-1/2 right-1.5 flex size-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full text-slate-500 hover:bg-slate-100 hover:text-emerald-700 disabled:cursor-wait disabled:opacity-60 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-emerald-300 motion-safe:transition ${focusRing}`}
            >
                <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="size-5">
                    <path d="M4 8a2 2 0 0 1 2-2h1.5l1.4-2h6.2l1.4 2H18a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8Z" />
                    <circle cx="12" cy="12.5" r="3.5" />
                </svg>
            </button>
            <input ref={fileInputRef} type="file" accept="image/*" onChange={handlePhoto} className="hidden" tabIndex={-1} aria-hidden="true" />

            {showList && (
                <div className="absolute z-20 mt-2 w-full overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-lg dark:border-zinc-800 dark:bg-zinc-900 dark:shadow-black/40">
                    <p className="sr-only" aria-live="polite">
                        {status === "loading"
                            ? "Looking at your photo"
                            : status === "error"
                                ? photoError
                                : results.length === 0 ? "No items match" : `${results.length} ${results.length === 1 ? "item" : "items"} found`}
                    </p>

                    {status === "loading" && (
                        <p className="flex items-center gap-3 px-4 py-3 text-sm text-slate-600 dark:text-zinc-300">
                            <span className="size-4 shrink-0 animate-spin rounded-full border-2 border-emerald-600/20 border-t-emerald-600 dark:border-emerald-400/20 dark:border-t-emerald-400" aria-hidden="true" />
                            Looking at your photo… (the first time takes a few seconds)
                        </p>
                    )}

                    {status === "error" && (
                        <p className="px-4 py-3 text-sm text-slate-600 dark:text-zinc-300">{photoError}</p>
                    )}

                    {status === "idle" && photo && (
                        <div className="flex items-center gap-3 border-b border-slate-200 px-4 py-2.5 dark:border-zinc-800">
                            <img src={photo.preview} alt="Your photo" className="size-10 shrink-0 rounded-lg object-cover" />
                            <p className="min-w-0 flex-1 text-sm text-slate-600 dark:text-zinc-300">
                                Results for <span className="font-semibold text-slate-900 dark:text-white">"{photo.label}"</span> from your photo
                            </p>
                            <button
                                type="button"
                                onClick={() => { setQuery(""); clearPhoto(); }}
                                className={`shrink-0 cursor-pointer rounded-md px-2 py-1 text-xs font-medium text-slate-500 hover:bg-slate-100 dark:text-zinc-400 dark:hover:bg-zinc-800 ${focusRing}`}
                            >
                                Clear
                            </button>
                        </div>
                    )}

                    {status === "idle" && (results.length === 0 ? (
                        <p className="px-4 py-3 text-sm text-slate-500 dark:text-zinc-400">No items match "{query.trim()}"</p>
                    ) : (
                        <ul aria-label="Search results" className="max-h-96 overflow-y-auto py-1">
                            {results.map((item, i) => (
                                <ResultRow
                                    key={item.key}
                                    item={item}
                                    text={photo ? "" : text}
                                    active={i === active}
                                    onOpen={() => openItem(item)}
                                    onHover={() => setActive(i)}
                                />
                            ))}
                        </ul>
                    ))}
                </div>
            )}
        </div>
    );
}
