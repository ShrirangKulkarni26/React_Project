import { configureStore } from "@reduxjs/toolkit";
import cartReducer from "./CartSlice.jsx";
import catalogReducer from "../catalog/catalogSlice.js";
export const store = configureStore({ reducer: { cart: cartReducer, catalog: catalogReducer } });
