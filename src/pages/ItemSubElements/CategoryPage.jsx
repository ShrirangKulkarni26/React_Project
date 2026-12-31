import {useDispatch, useSelector} from "react-redux";
import {Link, useParams} from "react-router-dom";
import {ItemCard} from "../Itemlist.jsx";
import LoadError from "../../components/LoadError.jsx";
import {loadCatalog} from "../../catalog/catalogSlice.js";
import {categoryThemes} from "./categoryThemes.js";
import CategoryHeader from "../../components/CategoryHeader.jsx";
import {useSort} from "../../hooks/useSort.js";
import {sortItems} from "../../utils/sortItems.js";

// One page for every category an admin adds: /items/cosmetics gives categoryId = "cosmetics".
export default function CategoryPage() {
    const {categoryId} = useParams();
    const {categories, items, status} = useSelector((state) => state.catalog);
    const dispatch = useDispatch();
    const {sort} = useSort();                             // before the early returns (rules of hooks)

    if (status === "error") {
        return (
            <section className="pt-8">
                <LoadError message="We could not load this category." onRetry={() => dispatch(loadCatalog())} />
            </section>
        );
    }

    if (status !== "ready") {
        return <p role="status" className="pt-8 text-slate-600 dark:text-zinc-400">Loading items…</p>;
    }

    const category = categories.find((c) => c.id === categoryId);
    if (!category) {
        return (
            <section className="pt-8 text-slate-600 dark:text-zinc-400">
                <h2 className="mb-2 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">Category not found</h2>
                <p>There is no category at this address. <Link to="/items" className="font-medium text-emerald-700 underline dark:text-emerald-400">See all categories</Link></p>
            </section>
        );
    }

    const theme = categoryThemes[category.theme] ?? categoryThemes.emerald;
    const categoryItems = sortItems(items.filter((item) => item.category_id === category.id), sort);

    return (
        <section className="pt-8">
            <CategoryHeader title={category.title} dotClass={theme.heading} showSort={categoryItems.length > 1} />

            {categoryItems.length === 0 ? (
                <p className="text-slate-600 dark:text-zinc-400">No items here yet. Please check back soon.</p>
            ) : (
                <ul className="grid grid-cols-[repeat(auto-fill,minmax(240px,1fr))] gap-5">
                    {categoryItems.map((item) => (
                        <ItemCard key={item.id} id={item.id} name={item.name} desc={item.description} emoji={item.emoji} price={item.price} theme={category.theme} />
                    ))}
                </ul>
            )}
        </section>
    );
}
