import {useNavigate} from "react-router-dom";
import {useWishlist} from "../wishlistReducer/useWishlist.js";

// Heart that adds an item to, or removes it from, the customer's wishlist.
// Guests are sent to the login page instead.
//   <WishlistButton item={{id, name, desc, emoji, price}} />
//   size: "md" (default, on item cards) or "sm" (in the search dropdown)
export default function WishlistButton({item, size = "md", className = ""}) {
    const {isWished, add, remove, canUse} = useWishlist();
    const navigate = useNavigate();
    const wished = canUse && isWished(item.name);

    function handleClick() {
        if (!canUse) {
            navigate("/login");
            return;
        }
        if (wished) remove(item.name);
        else add(item);
    }

    const label = !canUse
        ? `Sign in to save ${item.name} to your wishlist`
        : wished ? `Remove ${item.name} from wishlist` : `Add ${item.name} to wishlist`;

    return (
        <button
            type="button"
            onClick={handleClick}
            aria-label={label}
            aria-pressed={wished}
            title={label}
            className={`flex shrink-0 cursor-pointer items-center justify-center rounded-full border focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-500 motion-safe:transition ${
                size === "sm" ? "size-8" : "size-10"
            } ${
                wished
                    ? "border-rose-200 bg-rose-50 text-rose-600 hover:bg-rose-100 dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-400"
                    : "border-slate-200 bg-white text-slate-400 hover:text-rose-500 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-500 dark:hover:text-rose-400"
            } ${className}`}
        >
            <svg aria-hidden="true" viewBox="0 0 24 24" className={size === "sm" ? "size-4" : "size-5"} fill={wished ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2" strokeLinejoin="round">
                <path d="M12 20.5s-7.5-4.6-9.3-9.2C1.4 7.9 3.6 4.5 7.1 4.5c2 0 3.6 1.1 4.9 2.9 1.3-1.8 2.9-2.9 4.9-2.9 3.5 0 5.7 3.4 4.4 6.8-1.8 4.6-9.3 9.2-9.3 9.2Z" />
            </svg>
        </button>
    );
}
