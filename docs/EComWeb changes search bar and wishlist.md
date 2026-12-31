# EComWeb changes: search bar and wishlist

Dec 31, 2026 · @Shrirang

EComWeb now has one shared search bar on the Dashboard and Items pages, with Add to cart and wishlist buttons on every result. It also has a wishlist for each signed-in customer, with a total and a confirmed checkout to the cart. All code is under `src/` in the EComWeb project.

## Change log

Three changes, all made on 31 Dec 2026, newest first.

| Change | Files created | Files changed |
| --- | --- | --- |
| Wishlist for each signed-in customer | `wishlistReducer/WishlistSlice.js`, `wishlistReducer/useWishlist.js`, `wishlistReducer/wishlistStorage.js`, `components/WishlistButton.jsx`, `pages/Wishlist.jsx` | `cartReducer/Store.js`, `cartReducer/CartSlice.jsx`, `App.jsx`, `components/Header.jsx`, `pages/Itemlist.jsx`, `components/SearchBar.jsx` |
| Add to cart button on each search result | none | `components/SearchBar.jsx` |
| Shared search bar on Dashboard and Items | `components/SearchBar.jsx`, `catalog/builtInItems.js`, `catalog/useAllItems.js` | `pages/Dashboard.jsx`, `pages/Itemlist.jsx`, `pages/ItemSubElements/FashionElements.jsx`, `HomeElements.jsx`, `SportElements.jsx`, `Gadgets.jsx` |

Paths are relative to `src/`.

## Shared search bar

`components/SearchBar.jsx` lists every item whose name contains the typed characters, ignoring case, and is used on the Dashboard and the Items page.

- Each result shows the emoji, the name with the typed letters highlighted, the category and the price.
- Each result has an **Add to cart** button that becomes **✓ Remove**, and a ♡ wishlist button. The list stays open after either.
- Clicking the rest of a result, or pressing Enter, opens that item’s category page.
- Keyboard: ↑/↓ move the highlight, Enter opens, Escape clears, Tab reaches the buttons.
- It searches all four built-in categories plus the items admins added in Supabase.

To use it on another page, add `<SearchBar />`. Optional props:

| Prop | Default | Purpose |
| --- | --- | --- |
| `items` | every item in the store | List to search |
| `onSelect` | opens `/items/<category>` | Runs when a result is opened |
| `placeholder` | “Search items...” | Text in the empty box |
| `className` | none | Extra classes for width or margins |

To make search possible, the built-in item lists moved out of the category components into `catalog/builtInItems.js`. The category pages read from that file and look the same as before. `catalog/useAllItems.js` combines those lists with the admin-added items from Redux.

## Wishlist

Each signed-in customer has their own wishlist, keyed by their Supabase user id and saved in the browser so it survives a reload.

### Files

| File | Purpose |
| --- | --- |
| `wishlistReducer/WishlistSlice.js` | Reducer, actions, selectors and the checkout thunk |
| `wishlistReducer/useWishlist.js` | Hook that gives components the signed-in customer’s wishlist |
| `wishlistReducer/wishlistStorage.js` | Loads and saves wishlists in localStorage |
| `components/WishlistButton.jsx` | The ♡ toggle on item cards and search results |
| `pages/Wishlist.jsx` | The `/wishlist` page: items, total, Remove, Empty, Checkout |

### Reducer functions

Every action carries `userId`, which keeps each customer’s list separate.

| Action | Payload | What it does |
| --- | --- | --- |
| `addToWishlist` | `{userId, item}` | Adds the item; ignored if it is already there |
| `removeFromWishlist` | `{userId, name}` | Removes one item |
| `emptyWishlist` | `{userId}` | Clears that customer’s list |
| `checkoutWishlist` | `{userId, items}` | Empties the list; `CartSlice` adds the items to the cart, skipping any already there |

Also exported:

- `selectWishlist(state, userId)`: the customer’s items.
- `selectWishlistTotal(state, userId)`: the sum of their prices.
- `moveWishlistToCart(userId)`: a thunk that reads the list and dispatches `checkoutWishlist`. Use it instead of dispatching `checkoutWishlist` directly.

### How to use it

In a component, the hook picks up the signed-in customer automatically:

```jsx
const {items, total, count, isWished, add, remove, empty, checkout, canUse} = useWishlist();

add(item);       // addToWishlist
remove("Cap");   // removeFromWishlist
empty();         // emptyWishlist
checkout();      // moveWishlistToCart, then navigate("/payment")
```

For a heart toggle, use `<WishlistButton item={{id, name, desc, emoji, price}} />`. Guests who tap it go to the login page.

### What customers see

1. They tap ♡ on an item card or search result to save it.
2. The **Wishlist** link in the header shows a count and opens `/wishlist`, which lists the items and the total.
3. **Checkout wishlist** asks them to confirm before anything moves.
4. **Yes, checkout** moves every item to the cart, empties the wishlist and opens the payment page.

## Testing and open items

The project builds with `vite build`, ESLint reports no new problems, and automated tests passed for search, Add to cart from search, every wishlist action, checkout and reload persistence. None of it has been checked in a real browser yet.

- [ ] Click through the search bar and wishlist with `npm run dev`
- [ ] Delete the unused `components/SerachBar.jsx` (misspelled, imported nowhere)
- [ ] Decide whether search should include the live Gadgets API products; it searches the backup gadget list today
- [ ] Move wishlists to a Supabase `wishlists` table if customers need them on more than one device
- [ ] Remove the unused `eslint-disable` comment in `App.jsx` (an existing lint warning)
