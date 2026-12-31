// Keeps every customer's wishlist in the browser's localStorage, so it is
// still there after a page reload or the next visit on this browser.

const KEY = "ecom-wishlists";

// The wishlist slice's saved state, or undefined to start empty.
// Lists saved before quantities existed get quantity 1 on each item.
export function loadWishlists() {
    try {
        const saved = JSON.parse(localStorage.getItem(KEY));
        if (!saved || typeof saved.byUser !== "object") return undefined;
        const byUser = {};
        for (const [userId, items] of Object.entries(saved.byUser)) {
            if (Array.isArray(items)) byUser[userId] = items.map((item) => ({...item, quantity: item.quantity ?? 1}));
        }
        return {byUser};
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
