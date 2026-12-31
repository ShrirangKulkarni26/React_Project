import {createSlice} from "@reduxjs/toolkit"
import {checkoutWishlist} from "../wishlistReducer/WishlistSlice.js";

// cartItems: [{id, name, desc, emoji, price, quantity}], matched by name.
// itemQuantity: total number of units in the cart (2 shirts + 1 cap = 3).
const initialState= {cartItems:[], itemQuantity:0};

// Most units of one item a customer can put in the cart.
export const MAX_QUANTITY = 10;

// Keeps itemQuantity equal to the sum of every item's quantity.
function recount(state) {
    state.itemQuantity = state.cartItems.reduce((sum, item) => sum + item.quantity, 0);
}

const cartSlice=createSlice({
        name: "cart",
        initialState,

        reducers:{
            // action.payload is the item: {id, name, desc, emoji, price}.
            // First time: added with quantity 1. Already in the cart: quantity goes up by 1.
            addToCart:(state,action)=>{
                const existing = state.cartItems.find((item) => item.name === action.payload.name);
                if (existing) {
                    existing.quantity = Math.min(existing.quantity + 1, MAX_QUANTITY);
                } else {
                    state.cartItems.push({...action.payload, quantity: 1});
                }
                recount(state);
            },
            // action.payload: {name}. Adds one more unit (up to MAX_QUANTITY).
            increaseQuantity:(state,action)=>{
                const item = state.cartItems.find((i) => i.name === action.payload.name);
                if (item && item.quantity < MAX_QUANTITY) item.quantity += 1;
                recount(state);
            },
            // action.payload: {name}. Takes one unit off; at 0 the item leaves the cart.
            decreaseQuantity:(state,action)=>{
                const item = state.cartItems.find((i) => i.name === action.payload.name);
                if (!item) return;
                item.quantity -= 1;
                if (item.quantity <= 0) {
                    state.cartItems = state.cartItems.filter((i) => i.name !== action.payload.name);
                }
                recount(state);
            },
            // action.payload is the item to remove; matched by name. Removes every unit.
            removeFromCart:(state,action)=>{
                state.cartItems = state.cartItems.filter((item) => item.name !== action.payload.name);
                recount(state);
            },
            emptyCart:(state)=>{
                state.cartItems=[];
                state.itemQuantity =0;
            }
        },
        // Wishlist checkout: add the wishlist's items (1 of each), skipping any already in the cart.
        extraReducers:(builder)=>{
            builder.addCase(checkoutWishlist,(state,action)=>{
                for (const item of action.payload.items) {
                    if (!state.cartItems.some((c) => c.name === item.name)) state.cartItems.push({...item, quantity: 1});
                }
                recount(state);
            });
        }
    })


export default cartSlice.reducer;

export const {addToCart, increaseQuantity, decreaseQuantity, removeFromCart, emptyCart} = cartSlice.actions;
