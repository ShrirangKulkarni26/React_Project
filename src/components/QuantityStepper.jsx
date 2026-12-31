import {MAX_QUANTITY} from "../utils/quantity.js";

// The  − 2 +  control. It only draws the buttons; the parent decides what they do.
// Used by CartControl (cart) and the Wishlist page.
//
//   <QuantityStepper name="Shirt" quantity={2} onDecrease={...} onIncrease={...} />
//   removeLabel: what − says at quantity 1 (e.g. "Remove Shirt from cart")
//   size:        "md" (default) or "sm"
//   tone:        "emerald" (cart, default) or "rose" (wishlist)
export default function QuantityStepper({
    name,
    quantity,
    onDecrease,
    onIncrease,
    removeLabel = `Remove ${name}`,
    size = "md",
    tone = "emerald",
    className = "",
}) {
    const small = size === "sm";
    const colours = tone === "rose"
        ? {border: "border-rose-500 dark:border-rose-400", text: "text-rose-700 hover:bg-rose-100 dark:text-rose-300 dark:hover:bg-rose-500/15", ring: "focus-visible:outline-rose-500"}
        : {border: "border-emerald-600 dark:border-emerald-500", text: "text-emerald-700 hover:bg-emerald-100 dark:text-emerald-300 dark:hover:bg-emerald-500/15", ring: "focus-visible:outline-emerald-500"};

    const stepButton = `flex cursor-pointer items-center justify-center rounded-full font-semibold disabled:cursor-not-allowed disabled:text-slate-300 dark:disabled:text-zinc-600 focus-visible:outline-2 focus-visible:outline-offset-2 motion-safe:transition ${colours.text} ${colours.ring} ${
        small ? "size-7 text-base" : "size-8 text-lg"
    }`;

    return (
        <div
            role="group"
            aria-label={`${name} quantity`}
            className={`${className} inline-flex shrink-0 items-center gap-1 rounded-full border bg-white p-0.5 dark:bg-zinc-900 ${colours.border}`}
        >
            <button
                type="button"
                onClick={onDecrease}
                aria-label={quantity === 1 ? removeLabel : `Decrease ${name} quantity`}
                className={stepButton}
            >
                −
            </button>
            <span aria-live="polite" className={`text-center font-semibold tabular-nums text-slate-900 dark:text-white ${small ? "min-w-5 text-sm" : "min-w-6"}`}>
                {quantity}
            </span>
            <button
                type="button"
                onClick={onIncrease}
                disabled={quantity >= MAX_QUANTITY}
                aria-label={`Increase ${name} quantity`}
                title={quantity >= MAX_QUANTITY ? `Up to ${MAX_QUANTITY} per item` : undefined}
                className={stepButton}
            >
                +
            </button>
        </div>
    );
}
