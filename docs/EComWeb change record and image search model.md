# EComWeb change record and image search model

Dec 31, 2026 · @Shrirang

Eight changes were made to EComWeb on 31 Dec 2026: a shared search bar, cart and wishlist buttons in search results, a per-customer wishlist, cart and wishlist quantities, sorting by price, and photo search powered by a TensorFlow.js model that runs in the customer’s browser. All paths below are relative to `src/`.

## Change log

All eight changes were made on 31 Dec 2026, listed newest first.

| # | Change | What users see |
| --- | --- | --- |
| 8 | Photo search loading spinner | The magnifying glass in the search box turns into a small spinner while a photo is recognised |
| 7 | Photo search | A camera button in the search bar; a photo is recognised in the browser and matching items are listed |
| 6 | Sort by price | A “Sort by” dropdown on every category page: Featured, Price Low to High, Price High to Low |
| 5 | Wishlist quantities | A − n + stepper on each wishlist item; totals use price × quantity; checkout carries quantities into the cart |
| 4 | Cart quantities | “Add to cart” becomes a − n + stepper (up to 10 per item) on item cards, search, Dashboard and Payment |
| 3 | Wishlist | Each signed-in customer has a wishlist: ♡ to save, a `/wishlist` page with total, Remove, Empty and a confirmed Checkout |
| 2 | Add to cart from search | Every search result has its own cart button, so items can be added without leaving the list |
| 1 | Shared search bar | One search bar on the Dashboard and Items pages that lists every item whose name contains the typed letters |

## Files by feature

Seventeen new files were created; the table lists each feature’s new files first, then the existing files it changed.

| Feature | Files created | Files changed |
| --- | --- | --- |
| Shared search bar | `components/SearchBar.jsx`, `catalog/builtInItems.js`, `catalog/useAllItems.js` | `pages/Dashboard.jsx`, `pages/Itemlist.jsx`, `pages/ItemSubElements/FashionElements.jsx`, `HomeElements.jsx`, `SportElements.jsx`, `Gadgets.jsx` |
| Add to cart from search | none | `components/SearchBar.jsx` |
| Wishlist | `wishlistReducer/WishlistSlice.js`, `wishlistReducer/useWishlist.js`, `wishlistReducer/wishlistStorage.js`, `components/WishlistButton.jsx`, `pages/Wishlist.jsx` | `cartReducer/Store.js`, `cartReducer/CartSlice.jsx`, `App.jsx`, `components/Header.jsx`, `pages/Itemlist.jsx`, `components/SearchBar.jsx` |
| Cart quantities | `components/CartControl.jsx` | `cartReducer/CartSlice.jsx`, `utils/formatPrice.js`, `pages/Itemlist.jsx`, `components/SearchBar.jsx`, `pages/Dashboard.jsx`, `components/CartFooter.jsx`, `pages/Payment.jsx` |
| Wishlist quantities | `utils/quantity.js`, `components/QuantityStepper.jsx` | `wishlistReducer/WishlistSlice.js`, `useWishlist.js`, `wishlistStorage.js`, `pages/Wishlist.jsx`, `cartReducer/CartSlice.jsx`, `components/CartControl.jsx` |
| Sort by price | `utils/sortItems.js`, `hooks/useSort.js`, `components/SortSelect.jsx`, `components/CategoryHeader.jsx` | `pages/ItemSubElements/FashionElements.jsx`, `HomeElements.jsx`, `SportElements.jsx`, `Gadgets.jsx`, `CategoryPage.jsx` |
| Photo search | `imageSearch/classifyImage.js`, `imageSearch/photoMatches.js` | `components/SearchBar.jsx`, `package.json`, `package-lock.json` |
| Loading spinner | none | `components/SearchBar.jsx` |

### Reducer actions added

| Slice | Actions |
| --- | --- |
| Cart (`CartSlice.jsx`) | `increaseQuantity({name})`, `decreaseQuantity({name})`; `addToCart` now raises the quantity of an item already in the cart |
| Wishlist (`WishlistSlice.js`) | `addToWishlist`, `removeFromWishlist`, `emptyWishlist`, `checkoutWishlist`, `increaseWishlistQuantity`, `decreaseWishlistQuantity`, all with `userId`; thunk `moveWishlistToCart(userId)` |

## How the TensorFlow.js model works

Photo search uses **MobileNet v2**, a small image-recognition network that was trained on the ImageNet dataset to tell apart 1,000 everyday object types. It runs inside the customer’s browser through TensorFlow.js, so the photo never leaves their device and no API key or server is needed.

### From photo to results

1. **Load on first use.** Tapping 📷 the first time downloads TensorFlow.js and the model’s trained weights (a few MB). The browser caches them, so later searches start almost at once. The rest of the site never downloads them.
2. **Pick a backend.** `tf.ready()` chooses WebGL, which runs the maths on the graphics card, and falls back to the CPU if WebGL is unavailable.
3. **Prepare the image.** The chosen photo is loaded into an `<img>`. MobileNet resizes it to 224 × 224 pixels and scales each pixel’s colour values into the range the network was trained on.
4. **Run the network.** The image passes through a stack of convolution layers. Early layers pick out edges and colours, middle layers textures and parts such as laces or lenses, and late layers whole objects.
5. **Score every label.** The last layer gives a probability for each of the 1,000 labels, adding up to 1. `classifyImage()` returns the top 5, for example `running shoe 0.82, sandal 0.06`.
6. **Turn labels into items.** `findPhotoMatches()` in `photoMatches.js` looks at up to 3 guesses with at least 10% confidence. Each guess is checked against `LABEL_MAP` (whole-word keywords such as “running shoe” → Shoes and Sneakers); if none fits, it tries the model’s own words against item names. The first guess that finds items wins.
7. **Show results.** The search box shows the matched word, the dropdown lists exactly those items with a thumbnail of the photo, and cart and wishlist buttons work as usual. If nothing matches, the customer sees what the model thought it saw and is asked to try again or type.

### Limits

- MobileNet knows general object types, not brands or exact products, so it finds “Sneakers”, not a particular pair.
- Items with no matching ImageNet label, such as the yoga mat, are not recognised. Adding keywords to `LABEL_MAP` improves matches.
- Finding visually similar items would need a photo for every item and image embeddings stored in the database.

## Setup and open items

Run `npm install` once to fetch the two new packages, `@tensorflow/tfjs` and `@tensorflow-models/mobilenet`, then `npm run dev`. Every change passed `vite build`, ESLint and automated tests, and photo search has been confirmed working in the browser.

- [ ] Delete the unused `components/SerachBar.jsx` (misspelled, imported nowhere)
- [ ] Decide whether the sort should carry over when switching category tabs; it resets to Featured today
- [ ] Decide whether search should include the live Gadgets API products; it searches the backup gadget list today
- [ ] Move wishlists to a Supabase table if customers need them on more than one device; they are saved per browser today
- [ ] Extend `LABEL_MAP` for items photo search does not recognise yet
