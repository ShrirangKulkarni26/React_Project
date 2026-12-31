import { configureStore } from "@reduxjs/toolkit";
import cartReducer from "./CartSlice.jsx";
import catalogReducer from "../catalog/catalogSlice.js";
import wishlistReducer from "../wishlistReducer/WishlistSlice.js";
import { loadWishlists, saveWishlists } from "../wishlistReducer/wishlistStorage.js";

export const store = configureStore({
    reducer: { cart: cartReducer, catalog: catalogReducer, wishlist: wishlistReducer },
    // Every customer's wishlist, as saved in this browser last time.
    preloadedState: { wishlist: loadWishlists() },
});

// Save the wishlists whenever they change (other store changes are skipped).
let savedWishlists = store.getState().wishlist;
store.subscribe(() => {
    const wishlist = store.getState().wishlist;
    if (wishlist !== savedWishlists) {
        savedWishlists = wishlist;
        saveWishlists(wishlist);
    }
});
