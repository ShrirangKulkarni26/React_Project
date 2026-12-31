import {useMemo} from "react";
import {useSelector} from "react-redux";
import {builtInItems} from "./builtInItems.js";

// Every item in the store: the built-in ones, then the ones admins added.
// All in one shape: {id, name, desc, emoji, price, category, categoryName, theme, key}.
// `category` is the route segment, so /items/<category> opens the item's page.
export function useAllItems() {
    const catalogItems = useSelector((state) => state.catalog.items);
    const catalogCategories = useSelector((state) => state.catalog.categories);

    return useMemo(() => {
        const categoryById = new Map(catalogCategories.map((c) => [c.id, c]));
        const added = catalogItems.map((item) => {
            const category = categoryById.get(item.category_id);
            return {
                id: item.id,
                name: item.name,
                desc: item.description,
                emoji: item.emoji,
                price: item.price,
                category: item.category_id,
                categoryName: category?.title ?? "",
                theme: category?.theme,
                key: `${item.category_id}-${item.id}`,
            };
        });
        return [...builtInItems, ...added];
    }, [catalogItems, catalogCategories]);
}
