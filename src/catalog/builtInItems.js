// Items of the four built-in categories, in one place.
// The category pages list them, and the search bar searches them.
// (Admin-added items live in Supabase and come through catalogSlice.)

export const fashionItems = [
    {id: 1, name: "Shirt", desc: "Shirt from Parker", emoji: "👔", price: 1299},
    {id: 2, name: "T-shirt", desc: "Cotton crew-neck T-shirt from Levi's", emoji: "👕", price: 999},
    {id: 3, name: "Dress", desc: "Floral summer dress from Zara", emoji: "👗", price: 2999},
    {id: 4, name: "Cap", desc: "Adjustable baseball cap from Puma", emoji: "🧢", price: 599},
    {id: 5, name: "Jacket", desc: "Winter puffer jacket from Columbia", emoji: "🧥", price: 6499},
    {id: 18, name: "Jeans", desc: "Slim-fit stretch denim jeans from Wrangler", emoji: "👖", price: 2199},
    {id: 19, name: "Sneakers", desc: "Everyday canvas sneakers from Converse", emoji: "👟", price: 3999},
    {id: 20, name: "Handbag", desc: "Leather tote handbag from Caprese", emoji: "👜", price: 2499},
    {id: 21, name: "Sunglasses", desc: "Polarised aviator sunglasses from Ray-Ban", emoji: "🕶️", price: 7999},
];

// The Gadgets page loads live products from an API and falls back to this list.
// Search uses this list, since the API products are not kept in the store.
export const gadgetItems = [
    {id: 6, name: "Watch", desc: "Watch from timex", emoji: "⌚", price: 3499},
    {id: 7, name: "Phone", desc: "5G smartphone from Samsung", emoji: "📱", price: 18999},
    {id: 8, name: "Laptop", desc: "14-inch thin laptop from Lenovo", emoji: "💻", price: 54999},
    {id: 9, name: "Earbuds", desc: "Wireless earbuds from boAt", emoji: "🎧", price: 1499},
    {id: 22, name: "Tablet", desc: "10-inch Android tablet from Xiaomi", emoji: "📱", price: 13999},
    {id: 23, name: "Camera", desc: "Mirrorless camera with kit lens from Sony", emoji: "📷", price: 64999},
    {id: 24, name: "Smart speaker", desc: "Voice-controlled smart speaker from Amazon", emoji: "🔊", price: 4499},
    {id: 25, name: "Keyboard", desc: "Wireless mechanical keyboard from Logitech", emoji: "⌨️", price: 7499},
];

export const homeItems = [
    {id: 10, name: "Sofa", desc: "Three-seater fabric sofa from Urban Ladder", emoji: "🛋️", price: 24999},
    {id: 11, name: "Cookware set", desc: "Non-stick cookware set from Prestige", emoji: "🍳", price: 2799},
    {id: 12, name: "Bedsheet", desc: "Double bedsheet with pillow covers from Bombay Dyeing", emoji: "🛏️", price: 1099},
    {id: 13, name: "Plant pot", desc: "Ceramic plant pot from Ugaoo", emoji: "🪴", price: 449},
    {id: 26, name: "Table lamp", desc: "Wooden bedside table lamp from Philips", emoji: "💡", price: 1299},
    {id: 27, name: "Wall clock", desc: "Silent-sweep wall clock from Ajanta", emoji: "🕰️", price: 799},
    {id: 28, name: "Curtains", desc: "Blackout window curtains from Spaces", emoji: "🪟", price: 1499},
    {id: 29, name: "Dinner set", desc: "18-piece ceramic dinner set from Borosil", emoji: "🍽️", price: 3499},
];

export const sportsItems = [
    {id: 14, name: "Shoes", desc: "Shoes from woodland", emoji: "👟", price: 3499},
    {id: 15, name: "Badminton racket", desc: "Lightweight badminton racket from Yonex", emoji: "🏸", price: 1999},
    {id: 16, name: "Yoga mat", desc: "6 mm anti-slip yoga mat from Decathlon", emoji: "🧘", price: 699},
    {id: 17, name: "Bicycle", desc: "21-speed mountain bicycle from Hero", emoji: "🚲", price: 8999},
    {id: 30, name: "Football", desc: "Size 5 training football from Nivia", emoji: "⚽", price: 599},
    {id: 31, name: "Cricket bat", desc: "English willow cricket bat from SG", emoji: "🏏", price: 4999},
    {id: 32, name: "Dumbbells", desc: "Pair of 5 kg rubber dumbbells from Kore", emoji: "🏋️", price: 1299},
    {id: 33, name: "Water bottle", desc: "1-litre insulated sports bottle from Milton", emoji: "🧴", price: 349},
];

// Adds the fields the search bar needs: the category's route, its display name,
// its theme and a key that stays unique across categories.
function withCategory(items, category, categoryName) {
    return items.map((item) => ({
        ...item,
        category,
        categoryName,
        theme: category,
        key: `${category}-${item.id}`,
    }));
}

export const builtInItems = [
    ...withCategory(fashionItems, "fashion", "Fashion"),
    ...withCategory(gadgetItems, "gadgets", "Gadgets"),
    ...withCategory(homeItems, "home", "Home & Kitchen"),
    ...withCategory(sportsItems, "sports", "Sports"),
];
