// Turns the image model's guesses into items from our store.
//
// The model knows about 1,000 general labels ("running shoe", "sunglass", "cellular telephone"),
// which rarely match our item names exactly. LABEL_MAP translates them:
//   keywords – words to look for in the model's label (lower case, whole words; a plural "s" is allowed)
//   label    – what to show in the search box ("Results for 'shoes'")
//   terms    – item names that contain any of these words are shown
// Order matters: the first entry whose keyword matches wins (so "flowerpot" is checked before "pot").
export const LABEL_MAP = [
    // Fashion
    {keywords: ["running shoe", "loafer", "clog", "sandal", "cowboy boot", "shoe"], label: "shoes", terms: ["shoe", "sneaker"]},
    {keywords: ["sunglass", "dark glasses", "shades"], label: "sunglasses", terms: ["sunglasses"]},
    {keywords: ["jersey", "t-shirt", "tee shirt", "sweatshirt"], label: "t-shirts", terms: ["t-shirt"]},
    {keywords: ["jean", "denim"], label: "jeans", terms: ["jeans"]},
    {keywords: ["suit", "windsor tie", "bow tie", "cardigan"], label: "shirts", terms: ["shirt"]},
    {keywords: ["gown", "miniskirt", "overskirt", "hoopskirt", "sarong", "kimono", "abaya"], label: "dresses", terms: ["dress"]},
    {keywords: ["trench coat", "fur coat", "parka", "poncho", "coat"], label: "jackets", terms: ["jacket"]},
    {keywords: ["cowboy hat", "sombrero", "bonnet", "bathing cap", "hat"], label: "caps", terms: ["cap"]},
    {keywords: ["purse", "mailbag", "backpack", "wallet"], label: "bags", terms: ["handbag"]},
    // Gadgets
    {keywords: ["digital watch", "stopwatch"], label: "watches", terms: ["watch"]},
    {keywords: ["cellular telephone", "cellphone", "mobile phone", "dial telephone", "ipod"], label: "phones", terms: ["phone", "tablet"]},
    {keywords: ["laptop", "notebook", "desktop computer", "monitor"], label: "laptops", terms: ["laptop", "tablet"]},
    {keywords: ["headphone", "earphone", "earbud"], label: "earbuds", terms: ["earbuds"]},
    {keywords: ["reflex camera", "polaroid camera", "lens cap", "camera"], label: "cameras", terms: ["camera"]},
    {keywords: ["computer keyboard", "typewriter keyboard", "space bar", "keypad"], label: "keyboards", terms: ["keyboard"]},
    {keywords: ["loudspeaker", "speaker"], label: "speakers", terms: ["speaker"]},
    // Home & Kitchen
    {keywords: ["wall clock", "analog clock"], label: "clocks", terms: ["clock", "watch"]},
    {keywords: ["studio couch", "day bed", "couch", "sofa"], label: "sofas", terms: ["sofa"]},
    {keywords: ["flowerpot", "vase", "pot plant"], label: "plant pots", terms: ["plant pot"]},
    {keywords: ["frying pan", "skillet", "wok", "dutch oven", "caldron", "crock pot", "pot"], label: "cookware", terms: ["cookware"]},
    {keywords: ["quilt", "comforter", "four-poster", "pillow"], label: "bedding", terms: ["bedsheet"]},
    {keywords: ["table lamp", "lampshade", "lamp"], label: "lamps", terms: ["lamp"]},
    {keywords: ["shower curtain", "theater curtain", "window shade", "window screen", "curtain"], label: "curtains", terms: ["curtains"]},
    {keywords: ["plate", "soup bowl", "mixing bowl", "cup", "bowl"], label: "dinnerware", terms: ["dinner set"]},
    // Sports
    {keywords: ["soccer ball", "rugby ball", "football"], label: "footballs", terms: ["football"]},
    {keywords: ["racket", "racquet", "tennis ball", "shuttle"], label: "rackets", terms: ["racket"]},
    {keywords: ["mountain bike", "bicycle", "tricycle", "unicycle"], label: "bicycles", terms: ["bicycle"]},
    {keywords: ["dumbbell", "barbell"], label: "dumbbells", terms: ["dumbbell"]},
    {keywords: ["water bottle", "water jug", "pop bottle", "beer bottle", "bottle"], label: "bottles", terms: ["bottle"]},
    {keywords: ["baseball", "cricket"], label: "cricket bats", terms: ["cricket bat"]},
];

// Guesses below this confidence are ignored (0.1 = 10%).
export const MIN_CONFIDENCE = 0.1;
// Only the model's top guesses are tried.
const MAX_GUESSES = 3;

const lower = (s) => String(s ?? "").toLowerCase();

// True if `keyword` appears in `text` as whole words, optionally plural:
// "hat" matches "cowboy hat" but not "hatchet"; "sunglass" matches "sunglasses".
function hasWord(text, keyword) {
    const escaped = keyword.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    return new RegExp(`\\b${escaped}s?\\b`).test(text);
}

// Items whose name contains any of the terms.
function itemsWithTerms(items, terms) {
    return items.filter((item) => terms.some((t) => lower(item.name).includes(t)));
}

// Falls back to the model's own words: "laptop, laptop computer" -> items named "Laptop".
// Compares whole words, ignoring a plural "s" ("dumbbell" finds "Dumbbells").
function directMatches(className, items) {
    const words = lower(className).split(/[^a-z0-9-]+/).filter((w) => w.length >= 3);
    const singular = (w) => w.replace(/s$/, "");
    return items.filter((item) =>
        lower(item.name).split(/\s+/).some((nameWord) => words.some((w) => singular(w) === singular(nameWord)))
    );
}

// predictions: the model's guesses, best first. items: everything in the store (useAllItems()).
// Returns {label, names, guess} for the first confident guess that finds items, or null.
//   label – the word to show ("shoes"); names – item names to show; guess – what the model saw
export function findPhotoMatches(predictions, items) {
    const confident = predictions.filter((p) => p.probability >= MIN_CONFIDENCE).slice(0, MAX_GUESSES);

    for (const p of confident) {
        const className = lower(p.className);
        const entry = LABEL_MAP.find((e) => e.keywords.some((k) => hasWord(className, k)));
        let found = entry ? itemsWithTerms(items, entry.terms) : [];
        let label = entry?.label;
        if (found.length === 0) {
            found = directMatches(className, items);
            label = className.split(",")[0].trim();
        }
        if (found.length > 0) {
            return {label, names: [...new Set(found.map((i) => i.name))], guess: p.className};
        }
    }
    return null;
}

// Plain-words description of the model's best guess, for the "couldn't find it" message.
export function bestGuess(predictions) {
    const top = predictions[0];
    return top ? top.className.split(",")[0].trim() : null;
}
