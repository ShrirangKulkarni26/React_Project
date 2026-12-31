import {useSearchParams} from "react-router-dom";
import {DEFAULT_SORT, isValidSort} from "../utils/sortItems.js";

// The current sort, kept in the URL as ?sort=price-asc.
// Keeping it in the URL means a refresh, the Back button or a shared link keep the same order.
//
//   const {sort, setSort} = useSort();
export function useSort() {
    const [searchParams, setSearchParams] = useSearchParams();
    const fromUrl = searchParams.get("sort");
    const sort = isValidSort(fromUrl) ? fromUrl : DEFAULT_SORT;

    function setSort(value) {
        setSearchParams(
            (params) => {
                const next = new URLSearchParams(params);
                if (value === DEFAULT_SORT) next.delete("sort");      // keep the URL clean for the default
                else next.set("sort", value);
                return next;
            },
            {replace: true}                                          // changing the sort is not a new page in history
        );
    }

    return {sort, setSort};
}
