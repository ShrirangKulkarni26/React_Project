import {createAsyncThunk, createSlice} from "@reduxjs/toolkit";
import {supabase} from "../lib/supabase.js";

// The categories and items that admins added, loaded from Supabase.
// (The four built-in categories live in their own components, not here.)
const initialState = {
    categories: [],
    items: [],
    status: "idle",      // "idle" -> "loading" -> "ready" or "error"
};

// Supabase returns {data, error} instead of throwing. Throwing the error ourselves
// makes the thunk "rejected".
export const loadCatalog = createAsyncThunk("catalog/load", async () => {
    if (!supabase) return {categories: [], items: []};   // not set up: nothing to load

    const [categories, items] = await Promise.all([
        supabase.from("categories").select("*").order("created_at"),
        supabase.from("items").select("*").order("id"),
    ]);
    if (categories.error) throw categories.error;
    if (items.error) throw items.error;
    return {categories: categories.data, items: items.data};
});

// category: {id, title, emoji, blurb, theme}
export const addCategory = createAsyncThunk("catalog/addCategory", async (category) => {
    const {data, error} = await supabase.from("categories").insert(category).select().single();
    if (error) throw error;
    return data;                                          // the saved row
});

// item: {category_id, name, description, emoji, price}
export const addItem = createAsyncThunk("catalog/addItem", async (item) => {
    const {data, error} = await supabase.from("items").insert(item).select().single();
    if (error) throw error;
    return data;
});

const catalogSlice = createSlice({
    name: "catalog",
    initialState,
    reducers: {},
    // extraReducers respond to the thunks above.
    extraReducers: (builder) => {
        builder
            .addCase(loadCatalog.pending, (state) => {
                state.status = "loading";
            })
            .addCase(loadCatalog.fulfilled, (state, action) => {
                state.status = "ready";
                state.categories = action.payload.categories;
                state.items = action.payload.items;
            })
            .addCase(loadCatalog.rejected, (state) => {
                state.status = "error";
            })
            .addCase(addCategory.fulfilled, (state, action) => {
                state.categories.push(action.payload);
            })
            .addCase(addItem.fulfilled, (state, action) => {
                state.items.push(action.payload);
            });
    },
});

export default catalogSlice.reducer;
