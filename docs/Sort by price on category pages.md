# Sort by price on category pages

Dec 31, 2026 · @Shrirang

Every category page in EComWeb has a **Sort by** dropdown with three options: Featured (the original order), Price: Low to High, and Price: High to Low. It works on Fashion, Gadgets, Home, Sports and on categories admins add, and the chosen order is kept in the URL.

## Files

Four new files hold all the sort logic, and the five category pages use them. Paths are relative to `src/`.

| File | Status | Purpose |
| --- | --- | --- |
| `utils/sortItems.js` | Created | `SORT_OPTIONS`, `DEFAULT_SORT`, `isValidSort()` and `sortItems(items, sort)` |
| `hooks/useSort.js` | Created | `useSort()`: reads and writes the `?sort=` value in the URL |
| `components/SortSelect.jsx` | Created | The “Sort by” dropdown |
| `components/CategoryHeader.jsx` | Created | Category title with the dropdown beside it |
| `pages/ItemSubElements/FashionElements.jsx` | Changed | Uses `CategoryHeader`; sorts `fashionItems` |
| `pages/ItemSubElements/HomeElements.jsx` | Changed | Uses `CategoryHeader`; sorts `homeItems` |
| `pages/ItemSubElements/SportElements.jsx` | Changed | Uses `CategoryHeader`; sorts `sportsItems` |
| `pages/ItemSubElements/Gadgets.jsx` | Changed | Sorts the live API list or the backup list; dropdown hidden while loading |
| `pages/ItemSubElements/CategoryPage.jsx` | Changed | Sorts admin-added items; dropdown shown when there are 2 or more items |

## How it works

The chosen sort is stored in the URL, read by one hook, and applied by one pure function just before each page draws its items.

1. **The customer picks an option.** `SortSelect` calls `setSort("price-asc")`.
2. **The URL changes.** `setSort` updates the address to `/items/fashion?sort=price-asc`. It replaces the current history entry rather than adding one, so Back still goes to the previous page. Choosing Featured removes `?sort` entirely.
3. **The page re-renders.** The URL change makes `useSort()` return the new value. A missing or unknown value falls back to `"featured"`.
4. **The list is sorted.** The page calls `sortItems(items, sort)`, which returns a new sorted array and leaves the original list unchanged.
5. **The items are drawn** in that order with the usual `ItemCard`.

### Rules inside `sortItems`

| Option | URL value | Result |
| --- | --- | --- |
| Featured | none | Original order, same array returned |
| Price: Low to High | `price-asc` | Cheapest first |
| Price: High to Low | `price-desc` | Most expensive first |

- Items with the same price keep their original order, because JavaScript’s sort is stable.
- Items without a valid price go to the end in both directions.

### Why the URL and not Redux

The sort only changes how one page displays its list, so it does not belong in the store with the cart and wishlist. Keeping it in the URL means a refresh, the Back button or a shared link all show the same order.

## Adding sort to another page

Any page that lists items can be sorted with two lines plus the header:

```jsx
import CategoryHeader from "../../components/CategoryHeader.jsx";
import {useSort} from "../../hooks/useSort.js";
import {sortItems} from "../../utils/sortItems.js";

export default function FashionElements() {
    const {sort} = useSort();
    const items = sortItems(fashionItems, sort);

    return (
        <section className="pt-8">
            <CategoryHeader title="Fashion" dotClass={categoryThemes.fashion.heading} />
            <ul>{items.map((item) => <ItemCard key={item.id} {...item} theme="fashion" />)}</ul>
        </section>
    );
}
```

Call `useSort()` near the top of the component, before any early `return`, to follow React’s rules of hooks. `CategoryPage.jsx` does this.

| Export | From | Use |
| --- | --- | --- |
| `useSort()` | `hooks/useSort.js` | Returns `{sort, setSort}` |
| `sortItems(items, sort)` | `utils/sortItems.js` | Returns a sorted copy of `items` |
| `SORT_OPTIONS` | `utils/sortItems.js` | Options for the dropdown; add a new sort here |
| `<SortSelect />` | `components/SortSelect.jsx` | The dropdown on its own |
| `<CategoryHeader title dotClass showSort />` | `components/CategoryHeader.jsx` | Title plus dropdown; `showSort={false}` hides it |

To add another sort, such as Name A to Z, add an entry to `SORT_OPTIONS` and a matching case in `sortItems`.

## Testing and notes

The project builds, ESLint reports no problems in these files, and three automated tests passed. It has not been checked in a real browser yet.

- `sortItems` sorts ascending and descending, keeps Featured unchanged, keeps equal prices in order, puts missing prices last and never changes the original list.
- On the Fashion page, each dropdown option reorders the items and updates `?sort=` in the URL; Featured restores the original order and removes it.
- Opening `/items/fashion?sort=price-desc` directly starts sorted, with the dropdown already set.

Open items:

- [ ] Click through each category with `npm run dev`
- [ ] Decide whether the sort should carry over when switching category tabs; today the tabs link to the plain address, so it resets to Featured
