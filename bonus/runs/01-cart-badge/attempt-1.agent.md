I wrote the test to `tests/ui/generated/01-cart-badge.spec.ts`. I haven't run it, as you asked, and I didn't run the typecheck or the `--repeat-each=10` stability check either.

**Page objects used:**
- The `loggedIn` fixture, which gives the catalog page: `addToCart()` and `header.cartBadge`.
- `Header`: `openCart()`, `cartBadge` and `title`.
- `CartPage`: `items`, `itemNames`, `remove()` and `checkoutButton`.

**Taken from dom-snapshot** (`cart.html --login --add "Sauce Labs Backpack"`):
- The cart page's title text is "Your Cart", in `data-test="title"`.
- The `checkout` button exists on the cart page, so the test waits for it and the title before reading items. This matters because the cart reuses the catalog's `inventory-item` / `inventory-item-name` ids.
- The badge `shopping-cart-badge` shows the count as plain text ("1").

All the other selectors were already in the page objects. Each expected result in the test case is an assertion: the badge shows 2, the cart holds exactly the two products in order, and after removal only Bike Light is left and the badge shows 1. I also check that the badge is hidden at the start, so the "cart is empty" precondition is tested too.

---
turns: 9, cost: $0.2350, permission denials: []
