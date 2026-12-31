import {createSlice} from "@reduxjs/toolkit";
import {cartTotal} from "../utils/formatPrice.js";

// One wishlist per customer, keyed by their Supabase user id:
//   {byUser: {"<user id>": [{id, name, desc, emoji, price}, ...]}}
// Items are matched by name, the same way the cart does it.
const initialState = {byUser: {}};

const wishlistSlice = createSlice({
    name: "wishlist",
    initialState,
    reducers: {
        // payload: {userId, item}. Ignored if the item is already on the list.
        addToWishlist: (state, action) => {
            const {userId, item} = action.payload;
            const list = (state.byUser[userId] ??= []);
            if (!list.some((i) => i.name === item.name)) {
                const {id, name, desc, emoji, price} = item;
                list.push({id, name, desc, emoji, price});
            }
        },
        // payload: {userId, name}
        removeFromWishlist: (state, action) => {
            const {userId, name} = action.payload;
            const list = state.byUser[userId];
            if (list) state.byUser[userId] = list.filter((i) => i.name !== name);
        },
        // payload: {userId}
        emptyWishlist: (state, action) => {
            delete state.byUser[action.payload.userId];
        },
        // payload: {userId, items}. Empties the wishlist; the cart reducer listens
        // for this same action and adds the items to the cart (see CartSlice.jsx).
        // Dispatch it through moveWishlistToCart() below, which fills in `items`.
        checkoutWishlist: (state, action) => {
            delete state.byUser[action.payload.userId];
        },
    },
});

export default wishlistSlice.reducer;
export const {addToWishlist, removeFromWishlist, emptyWishlist, checkoutWishlist} = wishlistSlice.actions;

// ---------- Selectors ----------

// Same empty array every time, so useSelector does not re-render for nothing.
const EMPTY = [];

export const selectWishlist = (state, userId) => state.wishlist.byUser[userId] ?? EMPTY;
export const selectWishlistTotal = (state, userId) => cartTotal(selectWishlist(state, userId));

// ---------- Thunk ----------

// Checkout: moves the customer's whole wishlist into the cart, then empties it.
// Usage: dispatch(moveWishlistToCart(userId))
export const moveWishlistToCart = (userId) => (dispatch, getState) => {
    const items = selectWishlist(getState(), userId);
    if (items.length > 0) dispatch(checkoutWishlist({userId, items}));
};
