import {useState} from "react";
import {Link, useNavigate} from "react-router-dom";
import {useWishlist} from "../wishlistReducer/useWishlist.js";
import {formatPrice} from "../utils/formatPrice.js";
import {quantityOf} from "../utils/quantity.js";
import QuantityStepper from "../components/QuantityStepper.jsx";

const card = "rounded-2xl border border-slate-200 bg-white shadow-xs dark:border-zinc-800 dark:bg-zinc-900";
const focusRing = "focus-visible:outline-2 focus-visible:outline-offset-2";

// /wishlist (signed-in customers only): the saved items, their total,
// a - n + quantity stepper per item, and buttons to remove one, empty the list, or check out.
// Checkout asks for confirmation, then moves every item to the cart and opens payment.
export default function Wishlist() {
    const {items, total, count, increase, decrease, remove, empty, checkout} = useWishlist();
    const navigate = useNavigate();
    const [confirming, setConfirming] = useState(false);

    function handleCheckout() {
        checkout();                                       // wishlist -> cart, wishlist emptied
        navigate("/payment");
    }

    return (
        <main className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6">
            <header className="mb-6 flex flex-wrap items-end justify-between gap-3">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">Your wishlist</h1>
                    <p className="mt-1 text-slate-600 dark:text-zinc-400">
                        {count === 0 ? "Nothing saved yet." : `${count} ${count === 1 ? "item" : "items"} saved for later.`}
                    </p>
                </div>
                {count > 0 && (
                    <button
                        type="button"
                        onClick={() => { empty(); setConfirming(false); }}
                        className={`cursor-pointer rounded-lg px-3 py-2 text-sm font-medium text-rose-700 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-500/10 ${focusRing} focus-visible:outline-rose-500`}
                    >
                        Empty wishlist
                    </button>
                )}
            </header>

            {count === 0 ? (
                <div className={`${card} p-8 text-center`}>
                    <p className="text-5xl" aria-hidden="true">♡</p>
                    <p className="mt-3 text-slate-600 dark:text-zinc-400">Tap the heart on any item to save it here.</p>
                    <Link
                        to="/items"
                        className={`mt-5 inline-block rounded-full bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 ${focusRing} focus-visible:outline-emerald-500`}
                    >
                        Browse items
                    </Link>
                </div>
            ) : (
                <>
                    <ul className={`${card} divide-y divide-slate-200 dark:divide-zinc-800`}>
                        {items.map((item) => (
                            <li key={item.name} className="flex flex-wrap items-center gap-x-4 gap-y-2 p-4">
                                <span className="flex size-14 shrink-0 items-center justify-center rounded-xl bg-slate-50 text-3xl dark:bg-zinc-800" aria-hidden="true">
                                    {item.emoji}
                                </span>
                                <div className="min-w-0 flex-1">
                                    <p className="font-medium text-slate-900 dark:text-white">{item.name}</p>
                                    {item.desc && <p className="truncate text-sm text-slate-500 dark:text-zinc-400">{item.desc}</p>}
                                </div>
                                <QuantityStepper
                                    name={item.name}
                                    quantity={quantityOf(item)}
                                    onDecrease={() => decrease(item.name)}
                                    onIncrease={() => increase(item.name)}
                                    removeLabel={`Remove ${item.name} from wishlist`}
                                    size="sm"
                                    tone="rose"
                                />
                                <p className="w-24 shrink-0 text-right font-semibold text-slate-900 dark:text-white">
                                    {formatPrice(item.price * quantityOf(item))}
                                    {quantityOf(item) > 1 && (
                                        <span className="block text-xs font-normal text-slate-500 dark:text-zinc-400">{formatPrice(item.price)} each</span>
                                    )}
                                </p>
                                <button
                                    type="button"
                                    onClick={() => remove(item.name)}
                                    aria-label={`Remove ${item.name} from wishlist`}
                                    className={`shrink-0 cursor-pointer rounded-lg px-3 py-1.5 text-sm text-slate-600 hover:bg-slate-100 dark:text-zinc-400 dark:hover:bg-zinc-800 ${focusRing} focus-visible:outline-slate-400`}
                                >
                                    Remove
                                </button>
                            </li>
                        ))}
                    </ul>

                    <section aria-label="Wishlist total" className={`${card} mt-5 p-5`}>
                        <dl className="flex items-baseline justify-between text-lg font-bold text-slate-900 dark:text-white">
                            <dt>Total ({count} {count === 1 ? "item" : "items"})</dt>
                            <dd>{formatPrice(total)}</dd>
                        </dl>

                        {!confirming ? (
                            <button
                                type="button"
                                onClick={() => setConfirming(true)}
                                className={`mt-4 w-full cursor-pointer rounded-full bg-emerald-600 px-5 py-3 font-semibold text-white hover:bg-emerald-700 ${focusRing} focus-visible:outline-emerald-500`}
                            >
                                Checkout wishlist
                            </button>
                        ) : (
                            // The "are you serious?" step: nothing moves until they confirm.
                            <div role="alertdialog" aria-labelledby="confirm-title" className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 p-4 dark:border-emerald-500/30 dark:bg-emerald-500/10">
                                <p id="confirm-title" className="font-medium text-emerald-900 dark:text-emerald-100">
                                    Move all {count} {count === 1 ? "item" : "items"} ({formatPrice(total)}) to your cart and go to payment?
                                </p>
                                <p className="mt-1 text-sm text-emerald-800/80 dark:text-emerald-200/80">Each item goes in with its quantity; if it is already in your cart, the quantities are added together. Your wishlist will be emptied.</p>
                                <div className="mt-3 flex flex-wrap gap-2">
                                    <button
                                        type="button"
                                        onClick={handleCheckout}
                                        className={`cursor-pointer rounded-full bg-emerald-600 px-5 py-2 text-sm font-semibold text-white hover:bg-emerald-700 ${focusRing} focus-visible:outline-emerald-500`}
                                    >
                                        Yes, checkout
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setConfirming(false)}
                                        className={`cursor-pointer rounded-full border border-slate-300 bg-white px-5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300 ${focusRing} focus-visible:outline-slate-400`}
                                    >
                                        Not now
                                    </button>
                                </div>
                            </div>
                        )}
                    </section>
                </>
            )}
        </main>
    );
}
