// Most units of one item a customer can put in the cart or the wishlist.
export const MAX_QUANTITY = 10;

// Quantity of an item, counting old saved items without one as 1.
export const quantityOf = (item) => item.quantity ?? 1;
