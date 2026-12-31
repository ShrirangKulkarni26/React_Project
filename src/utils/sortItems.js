// Sorting for the category pages.
// `value` is what goes in the URL (?sort=price-asc); `label` is what the dropdown shows.
export const SORT_OPTIONS = [
    {value: "featured", label: "Featured"},
    {value: "price-asc", label: "Price: Low to High"},
    {value: "price-desc", label: "Price: High to Low"},
];

export const DEFAULT_SORT = "featured";

// True if `value` is one of SORT_OPTIONS (so a typo in the URL falls back to the default).
export const isValidSort = (value) => SORT_OPTIONS.some((o) => o.value === value);

// Returns a NEW sorted array; the original list is never changed.
// "featured" keeps the original order. Items with the same price keep their
// original order too (Array.prototype.sort is stable). Items without a price go last.
export function sortItems(items, sort) {
    if (sort !== "price-asc" && sort !== "price-desc") return items;
    const direction = sort === "price-asc" ? 1 : -1;
    const priceOf = (item) => {
        const n = Number(item.price);
        return Number.isFinite(n) ? n : null;
    };
    return [...items].sort((a, b) => {
        const pa = priceOf(a);
        const pb = priceOf(b);
        if (pa === null || pb === null) return (pa === null) - (pb === null);   // missing price last
        return (pa - pb) * direction;
    });
}
