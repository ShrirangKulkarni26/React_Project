import {useDispatch, useSelector} from "react-redux";
import {addToCart, decreaseQuantity, increaseQuantity} from "../cartReducer/CartSlice.jsx";
import QuantityStepper from "./QuantityStepper.jsx";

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

    if (quantity === 0) {
        const {id, name, desc, emoji, price} = item;
        return (
            <button
                type="button"
                onClick={() => dispatch(addToCart({id, name, desc, emoji, price}))}
                aria-label={`Add ${item.name} to cart`}
                className={`${className} shrink-0 cursor-pointer font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-500 motion-safe:transition ${
                    addClassName ?? `rounded-full bg-emerald-600 text-white hover:bg-emerald-700 ${size === "sm" ? "px-3.5 py-1.5 text-sm" : "px-4 py-2 text-sm"}`
                }`}
            >
                Add to cart
            </button>
        );
    }

    return (
        <QuantityStepper
            name={item.name}
            quantity={quantity}
            onDecrease={() => dispatch(decreaseQuantity({name: item.name}))}
            onIncrease={() => dispatch(increaseQuantity({name: item.name}))}
            removeLabel={`Remove ${item.name} from cart`}
            size={size}
            className={className}
        />
    );
}
