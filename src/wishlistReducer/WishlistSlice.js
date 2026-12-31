import {createSlice} from "@reduxjs/toolkit";
import {cartTotal} from "../utils/formatPrice.js";
import {MAX_QUANTITY, quantityOf} from "../utils/quantity.js";

// One wishlist per customer, keyed by their Supabase user id:
//   {byUser: {"<user id>": [{id, name, desc, emoji, price, quantity}, ...]}}
// Items are matched by name, the same way the cart does it.
const initialState = {byUser: {}};

// The customer's list item with this name, or undefined.
function findItem(state, userId, name) {
    return state.byUser[userId]?.find((i) => i.name === name);
}

const wishlistSlice = createSlice({
    name: "wishlist",
    initialState,
    reducers: {
        // payload: {userId, item}. Adds it with quantity 1; ignored if it is already on the list
        // (use increaseWishlistQuantity to want more than one).
        addToWishlist: (state, action) => {
            const {userId, item} = action.payload;
            const list = (state.byUser[userId] ??= []);
            if (!list.some((i) => i.name === item.name)) {
                const {id, name, desc, emoji, price} = item;
                list.push({id, name, desc, emoji, price, quantity: 1});
            }
        },
        // payload: {userId, name}. One more unit, up to MAX_QUANTITY.
        increaseWishlistQuantity: (state, action) => {
            const item = findItem(state, action.payload.userId, action.payload.name);
            if (item) item.quantity = Math.min(quantityOf(item) + 1, MAX_QUANTITY);
        },
        // payload: {userId, name}. One unit fewer; at 0 the item leaves the list.
        decreaseWishlistQuantity: (state, action) => {
            const {userId, name} = action.payload;
            const item = findItem(state, userId, name);
            if (!item) return;
            item.quantity = quantityOf(item) - 1;
            if (item.quantity <= 0) state.byUser[userId] = state.byUser[userId].filter((i) => i.name !== name);
        },
        // payload: {userId, name}. Removes the item, whatever its quantity.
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
        // for this same action and adds the items, with their quantities, to the cart.
        // Dispatch it through moveWishlistToCart() below, which fills in `items`.
        checkoutWishlist: (state, action) => {
            delete state.byUser[action.payload.userId];
        },
    },
});

export default wishlistSlice.reducer;
export const {
    addToWishlist,
    increaseWishlistQuantity,
    decreaseWishlistQuantity,
    removeFromWishlist,
    emptyWishlist,
    checkoutWishlist,
} = wishlistSlice.actions;

// ---------- Selectors ----------

// Same empty array every time, so useSelector does not re-render for nothing.
const EMPTY = [];

export const selectWishlist = (state, userId) => state.wishlist.byUser[userId] ?? EMPTY;
// Price x quantity, summed.
export const selectWishlistTotal = (state, userId) => cartTotal(selectWishlist(state, userId));
// Total units (2 shirts + 1 cap = 3).
export const selectWishlistUnits = (state, userId) =>
    selectWishlist(state, userId).reduce((sum, item) => sum + quantityOf(item), 0);

// ---------- Thunk ----------

// Checkout: moves the customer's whole wishlist into the cart, then empties it.
// Usage: dispatch(moveWishlistToCart(userId))
export const moveWishlistToCart = (userId) => (dispatch, getState) => {
    const items = selectWishlist(getState(), userId);
    if (items.length > 0) dispatch(checkoutWishlist({userId, items}));
};
