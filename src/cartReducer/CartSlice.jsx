import {createSlice} from "@reduxjs/toolkit"
import {checkoutWishlist} from "../wishlistReducer/WishlistSlice.js";
import {MAX_QUANTITY, quantityOf} from "../utils/quantity.js";

// cartItems: [{id, name, desc, emoji, price, quantity}], matched by name.
// itemQuantity: total number of units in the cart (2 shirts + 1 cap = 3).
const initialState= {cartItems:[], itemQuantity:0};

// MAX_QUANTITY (10 per item) comes from utils/quantity.js, shared with the wishlist.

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
        // Wishlist checkout: add each wishlist item with its quantity. If the item is
        // already in the cart, the quantities are added together (up to MAX_QUANTITY).
        extraReducers:(builder)=>{
            builder.addCase(checkoutWishlist,(state,action)=>{
                for (const item of action.payload.items) {
                    const existing = state.cartItems.find((c) => c.name === item.name);
                    if (existing) {
                        existing.quantity = Math.min(existing.quantity + quantityOf(item), MAX_QUANTITY);
                    } else {
                        state.cartItems.push({...item, quantity: Math.min(quantityOf(item), MAX_QUANTITY)});
                    }
                }
                recount(state);
            });
        }
    })


export default cartSlice.reducer;

export const {addToCart, increaseQuantity, decreaseQuantity, removeFromCart, emptyCart} = cartSlice.actions;
