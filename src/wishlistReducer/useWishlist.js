import {useCallback} from "react";
import {useDispatch, useSelector} from "react-redux";
import {useAuth} from "../context/AuthContext.js";
import {
    addToWishlist,
    decreaseWishlistQuantity,
    emptyWishlist,
    increaseWishlistQuantity,
    moveWishlistToCart,
    removeFromWishlist,
    selectWishlist,
    selectWishlistTotal,
    selectWishlistUnits,
} from "./WishlistSlice.js";

// The signed-in customer's wishlist, with actions already bound to their user id.
// Components use this instead of passing the user id around.
//
//   const {items, total, count, isWished, add, increase, decrease, remove, empty, checkout, canUse} = useWishlist();
//
// count = total units (2 shirts + 1 cap = 3). canUse is false for guests:
// their actions do nothing, and the UI sends them to sign in.
export function useWishlist() {
    const {user} = useAuth();
    const userId = user?.id;
    const dispatch = useDispatch();

    const items = useSelector((state) => selectWishlist(state, userId));
    const total = useSelector((state) => selectWishlistTotal(state, userId));
    const count = useSelector((state) => selectWishlistUnits(state, userId));

    const isWished = useCallback((name) => items.some((i) => i.name === name), [items]);
    const add = useCallback((item) => userId && dispatch(addToWishlist({userId, item})), [dispatch, userId]);
    const increase = useCallback((name) => userId && dispatch(increaseWishlistQuantity({userId, name})), [dispatch, userId]);
    const decrease = useCallback((name) => userId && dispatch(decreaseWishlistQuantity({userId, name})), [dispatch, userId]);
    const remove = useCallback((name) => userId && dispatch(removeFromWishlist({userId, name})), [dispatch, userId]);
    const empty = useCallback(() => userId && dispatch(emptyWishlist({userId})), [dispatch, userId]);
    const checkout = useCallback(() => userId && dispatch(moveWishlistToCart(userId)), [dispatch, userId]);

    return {items, total, count, isWished, add, increase, decrease, remove, empty, checkout, canUse: Boolean(userId)};
}
