// Addresses already used by the built-in category pages.
export const RESERVED_SLUGS = ["fashion", "gadgets", "home", "sports"];

// Turns a title into the last part of a page address, e.g. "Bath & Body" -> "bath-body".
export function makeSlug(title) {
    return title
        .normalize("NFKD")                   // split "é" into "e" + accent...
        .replace(/[\u0300-\u036f]/g, "")     // ...and drop the accent
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")         // everything else becomes a hyphen
        .replace(/^-|-$/g, "");              // no hyphen at the start or end
}
