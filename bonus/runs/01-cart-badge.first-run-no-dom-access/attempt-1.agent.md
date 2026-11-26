I wrote the test to `tests/ui/generated/01-cart-badge.spec.ts`. I didn't run it, as you asked, and I didn't run the typecheck or `--list` either.

**Page objects used** (all from `src/ui/fixtures.ts`):
- **`loggedIn` (InventoryPage):** `addToCart()`, plus `header.cartBadge` and `header.openCart()`.
- **`cartPage` (CartPage):** `items`, `itemNames`, `remove()`, `checkoutButton` and `header.cartBadge`.

**Assertions:**
- **Precondition:** the cart badge is hidden at the start, which shows the cart is empty.
- **Step 1:** the badge shows `2`.
- **Step 2:** the URL is `/cart.html`, the cart holds exactly 2 items, and their names are Backpack and Bike Light.
- **Step 3:** the cart holds 1 item, Bike Light, and the badge shows `1`.

Before reading the cart, the test waits for the checkout button, since only the cart page has it. That covers the rule in CLAUDE.md about waiting for an element unique to the new page.

**Selectors taken from dom-snapshot:** none. I tried to run `node bonus/dom-snapshot.mts` to confirm the cart page, but the shell blocked it pending manual approval. The page objects already cover every selector and text the test needs, and `tests/ui/cart.spec.ts` uses the same ones. The product names come from the test case.

The names check expects the cart to list items in the order they were added, as `tests/ui/cart.spec.ts` does. I haven't checked that order on the live site.

CLAUDE.md asks for `--headed --repeat-each=10` on any test that touches navigation. This one opens the cart, so that stability check is still to do.

---
turns: 12, cost: $0.3072, permission denials: [{"tool_name":"PowerShell","tool_use_id":"toolu_01RVXdpRMYtxECaC3u6omoZF","tool_input":{"command":"Get-ChildItem src/ui -Recurse -File | % FullName; Get-ChildItem tests/ui -Recurse | % FullName","description":"List UI source and test files"}},{"tool_name":"PowerShell","tool_use_id":"toolu_01CCPgD1md7X2vrdnWadW95S","tool_input":{"command":"node bonus/dom-snapshot.mts inventory.html --login | Select-String -Pattern 'shopping-cart' ; \"-----\"; node bonus/dom-snapshot.mts cart.html --login --add \"Sauce Labs Backpack\" | Select-String -Pattern 'shopping-cart|inventory-item|checkout|Remove'","timeout":180000,"description":"Check cart badge and cart page DOM on live site"}},{"tool_name":"PowerShell","tool_use_id":"toolu_01T2dwYknnQwtmoem9DZxc2r","tool_input":{"command":"node bonus/dom-snapshot.mts inventory.html --login > \"<scratchpad>\\inv.txt\"; node bonus/dom-snapshot.mts cart.html --login --add \"Sauce Labs Backpack\" > \"<scratchpad>\\cart.txt\"","timeout":180000,"description":"Save live DOM snapshots of inventory and cart"}},{"tool_name":"PowerShell","tool_use_id":"toolu_01Vy9o9o6auoPER9L9bJdMuL","tool_input":{"command":"node bonus/dom-snapshot.mts cart.html --login --add \"Sauce Labs Backpack\"","timeout":180000,"description":"Snapshot live cart DOM with one item"}}]
