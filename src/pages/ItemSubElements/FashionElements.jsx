import {ItemCard} from "../Itemlist.jsx";
import {categoryThemes} from "./categoryThemes.js";
import {fashionItems} from "../../catalog/builtInItems.js";

export default function FashionElements() {
    return(
        <section className="pt-8">
            <h2 className="mb-5 flex items-center gap-2.5 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                <span className={`h-3 w-3 shrink-0 rounded-full ${categoryThemes.fashion.heading}`} aria-hidden="true" />
                Fashion</h2>
            <ul className="grid grid-cols-[repeat(auto-fill,minmax(240px,1fr))] gap-5">
                {fashionItems.map((item) => (<ItemCard key={item.id} {...item} theme="fashion" />))}
            </ul>
        </section>
    )

}