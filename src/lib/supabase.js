import {createClient} from "@supabase/supabase-js";

const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

// createClient throws on a malformed address, which would blank the whole shop, so check it first.
const isConfigured = /^https?:\/\//.test(url ?? "") && URL.canParse(url) && Boolean(key);

// null means "Supabase is not set up": the shop still works, just without admin-made categories.
export const supabase = isConfigured ? createClient(url, key) : null;
