import {ItemCard} from "../Itemlist.jsx";
import {categoryThemes} from "./categoryThemes.js";
import {homeItems} from "../../catalog/builtInItems.js";
import CategoryHeader from "../../components/CategoryHeader.jsx";
import {useSort} from "../../hooks/useSort.js";
import {sortItems} from "../../utils/sortItems.js";

export default function HomeElements() {
    const {sort} = useSort();
    const items = sortItems(homeItems, sort);              // new array in the chosen order

    return(
        <section className="pt-8">
            <CategoryHeader title="Home & Kitchen" dotClass={categoryThemes.home.heading} />
            <ul className="grid grid-cols-[repeat(auto-fill,minmax(240px,1fr))] gap-5">
                {items.map((item) => (<ItemCard key={item.id} {...item} theme="home" />))}
            </ul>
        </section>
    )
}
