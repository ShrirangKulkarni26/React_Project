import SortSelect from "./SortSelect.jsx";

// Heading row of a category page: coloured dot + title on the left, "Sort by" on the right.
//   <CategoryHeader title="Fashion" dotClass={categoryThemes.fashion.heading} />
// showSort={false} hides the dropdown (e.g. while the list is still loading).
export default function CategoryHeader({title, dotClass, showSort = true}) {
    return (
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <h2 className="flex items-center gap-2.5 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                <span className={`h-3 w-3 shrink-0 rounded-full ${dotClass}`} aria-hidden="true" />
                {title}
            </h2>
            {showSort && <SortSelect />}
        </div>
    );
}
