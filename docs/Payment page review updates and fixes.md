# Payment page review: updates and fixes

Dec 31, 2026 · @Shrirang

## Summary

The duplicate console logs on the Payment page come from React StrictMode in development, not from a bug, and they do not duplicate anything on screen. The review of `Payment.jsx` found five other problems, the main one being that the item list renders nothing because the `map` callback returns no JSX.

The page reads `cartItems` and `itemQuantity` from the Redux `cart` slice with `useSelector` and is meant to list the ordered items. No code has been changed yet: this doc records the findings and the recommended fixes.

## Why console logs appear twice

In development, `<React.StrictMode>` renders every component twice on purpose to catch impure render logic. The `console.log` sits inside `orderedItems.map(...)`, which runs during render, so each log prints twice.

- This happens only in development. A production build (`npm run build`) renders once.
- Recent React versions grey out the second log in the browser console.
- To confirm, remove `<React.StrictMode>` from `main.jsx` or `index.js` for a moment and reload. Put it back afterwards.
- A less common cause: if cart state changes after the first render, `useSelector` triggers a real re-render and the logs run again.

## Effect on the display

StrictMode’s double render does not change the screen. React discards the extra render’s result and updates the DOM once, so each item would appear once.

- **The list is currently empty** because the `map` callback returns nothing. This is unrelated to StrictMode.
- **Duplicate items can appear if the data itself is duplicated.** StrictMode also runs `useEffect` twice on first mount in development. A `dispatch(addToCart(item))` inside an effect would store the item twice in Redux, and it would then show twice.
- Fix for the second case: dispatch from an event handler such as `onClick`, or have the reducer skip an `item.id` already in the cart. Redux DevTools shows whether an item was stored twice.

## Issues found and fixes

Five problems in `Payment.jsx`, ordered by impact.

| Issue | Problem | Fix |
| --- | --- | --- |
| `map` returns nothing | The callback uses `{}` with only a `console.log`, so no items render | Return JSX for each item, with a `key` |
| Wrong `fallback` prop | `fallback` expects an element, but a function is passed | Use `fallback={<Fallback />}` or `FallbackComponent={Fallback}` |
| ErrorBoundary scope | It catches errors only in its children, not in `Payment`’s own `useSelector` calls | Wrap `<Payment />` in the boundary from the parent component |
| `displayItems` unused | The function is defined but never called | Remove it, or call it from an event handler |
| Typo | Fallback text says “probblem” | Change to “problem” |

## Corrected Payment component

This version applies the fixes above. It assumes each cart item has `id` and `name` fields; adjust them to match the cart slice.

```jsx
// Payment.jsx
import { useEffect } from "react";
import { useSelector } from "react-redux";

export default function Payment() {
  const orderedItems = useSelector((state) => state.cart.cartItems);
  const itemQuantity = useSelector((state) => state.cart.itemQuantity);

  // Logs when the cart changes, not on every render
  useEffect(() => {
    console.log(orderedItems, itemQuantity);
  }, [orderedItems, itemQuantity]);

  return (
    <main className="mx-auto w-full max-w-xl px-4 py-12 sm:px-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
          This is Payment
        </h1>
        <h2>Your items</h2>
        <ul>
          {orderedItems.map((item) => (
            <li key={item.id}>{item.name}</li>
          ))}
        </ul>
      </div>
    </main>
  );
}
```

The error boundary moves to the parent, so it also covers errors in `Payment` itself:

```jsx
// Parent component
import { ErrorBoundary } from "react-error-boundary";
import Payment from "./Payment";

function Fallback() {
  return (
    <h1 className="rounded-xl border border-red-200 bg-red-50 p-4 text-lg font-semibold text-red-700 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300">
      There is a problem
    </h1>
  );
}

<ErrorBoundary FallbackComponent={Fallback} onError={(error) => console.log(error)}>
  <Payment />
</ErrorBoundary>
```

The `useEffect` log may still print twice on first load in development, because StrictMode runs effects twice on mount.

## Next steps

- [ ] Replace `Payment.jsx` with the corrected version
- [ ] Move the `ErrorBoundary` into the parent component
- [ ] Check the cart item fields (`id`, `name`) against the cart slice
- [ ] Confirm in Redux DevTools that items are not stored twice
- [ ] Keep `<React.StrictMode>` enabled in development
