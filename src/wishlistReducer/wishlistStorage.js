// Keeps every customer's wishlist in the browser's localStorage, so it is
// still there after a page reload or the next visit on this browser.

const KEY = "ecom-wishlists";

// The wishlist slice's saved state, or undefined to start empty.
export function loadWishlists() {
    try {
        const saved = JSON.parse(localStorage.getItem(KEY));
        return saved && typeof saved.byUser === "object" ? saved : undefined;
    } catch {
        return undefined;                                 // nothing saved, bad JSON, or storage blocked
    }
}

export function saveWishlists(wishlistState) {
    try {
        localStorage.setItem(KEY, JSON.stringify(wishlistState));
    } catch {
        // Storage full or blocked (e.g. private mode): the wishlist still works until reload.
    }
}
