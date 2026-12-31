import {useDispatch, useSelector} from "react-redux";
import {addToCart, decreaseQuantity, increaseQuantity, MAX_QUANTITY} from "../cartReducer/CartSlice.jsx";

// "Add to cart" button that turns into a  − 2 +  quantity stepper once the item is in the cart.
// Pressing − at 1 removes the item. + stops at MAX_QUANTITY.
//
//   <CartControl item={{id, name, desc, emoji, price}} />
//   size:         "md" (default) or "sm" (search dropdown)
//   addClassName: classes for the "Add to cart" button, to match the card's colours
//   className:    extra classes for the outer element (margins)
export default function CartControl({item, size = "md", addClassName, className = ""}) {
    const dispatch = useDispatch();
    // 0 when the item is not in the cart.
    const quantity = useSelector((state) => state.cart.cartItems.find((c) => c.name === item.name)?.quantity ?? 0);
    const small = size === "sm";
    const focusRing = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-500";

    if (quantity === 0) {
        const {id, name, desc, emoji, price} = item;
        return (
            <button
                type="button"
                onClick={() => dispatch(addToCart({id, name, desc, emoji, price}))}
                aria-label={`Add ${item.name} to cart`}
                className={`${className} shrink-0 cursor-pointer font-medium motion-safe:transition ${focusRing} ${
                    addClassName ?? `rounded-full bg-emerald-600 text-white hover:bg-emerald-700 ${small ? "px-3.5 py-1.5 text-sm" : "px-4 py-2 text-sm"}`
                }`}
            >
                Add to cart
            </button>
        );
    }

    const stepButton = `flex cursor-pointer items-center justify-center rounded-full font-semibold text-emerald-700 hover:bg-emerald-100 disabled:cursor-not-allowed disabled:text-slate-300 dark:text-emerald-300 dark:hover:bg-emerald-500/15 dark:disabled:text-zinc-600 motion-safe:transition ${focusRing} ${
        small ? "size-7 text-base" : "size-8 text-lg"
    }`;

    return (
        <div
            role="group"
            aria-label={`${item.name} quantity`}
            className={`${className} inline-flex shrink-0 items-center gap-1 rounded-full border border-emerald-600 bg-white p-0.5 dark:border-emerald-500 dark:bg-zinc-900`}
        >
            <button
                type="button"
                onClick={() => dispatch(decreaseQuantity({name: item.name}))}
                aria-label={quantity === 1 ? `Remove ${item.name} from cart` : `Decrease ${item.name} quantity`}
                className={stepButton}
            >
                −
            </button>
            <span
                aria-live="polite"
                className={`text-center font-semibold tabular-nums text-slate-900 dark:text-white ${small ? "min-w-5 text-sm" : "min-w-6"}`}
            >
                {quantity}
            </span>
            <button
                type="button"
                onClick={() => dispatch(increaseQuantity({name: item.name}))}
                disabled={quantity >= MAX_QUANTITY}
                aria-label={`Increase ${item.name} quantity`}
                title={quantity >= MAX_QUANTITY ? `Up to ${MAX_QUANTITY} per item` : undefined}
                className={stepButton}
            >
                +
            </button>
        </div>
    );
}
