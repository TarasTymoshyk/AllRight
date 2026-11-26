I wrote the test to `tests/ui/generated/04-checkout-cancel.spec.ts`. I haven't run it (as you asked) or the typecheck, so it's unverified until the pipeline runs it.

**Page objects and fixtures used:**
- The `loggedIn` fixture, which is an `InventoryPage`: `addToCart`, `sortSelect`, and its `header` (`title`, `cartBadge`, `openCart`).
- `CartPage`: `checkoutButton` and `itemNames`.
- `CheckoutPage`: `fillInfo` with Ivan / Test / 01001, plus the `CustomerInfo` type.

**Taken from dom-snapshot** (I captured `checkout-step-one.html`, `checkout-step-two.html`, `cart.html` and `inventory.html`):
- **Cancel button:** `data-test="cancel"`. It's the same on both checkout steps and the page objects don't include it.
- **Page titles** (`data-test="title"`): "Your Cart", "Checkout: Your Information", "Checkout: Overview" and "Products". The cart badge is `data-test="shopping-cart-badge"`.

**Assertions:**
- Every expected result in the test case is asserted. I also check the starting precondition (empty cart, so no badge) and the title of each checkout step.
- After each navigation, the test waits for something that only exists on the new page before reading it: the Checkout button in the cart, the sort dropdown in the catalog.

---
turns: 19, cost: $0.4657, permission denials: [{"tool_name":"PowerShell","tool_use_id":"toolu_01UYfCGX9eD6wkx6bNoSoUTK","tool_input":{"command":"Get-ChildItem src/ui -Recurse -File | % { \"=== $($_.FullName)\"; Get-Content $_.FullName -Raw }; Get-ChildItem tests/ui/generated; Get-Content tests/ui/checkout.spec.ts -Raw","description":"Read UI fixtures, page objects, checkout spec"}},{"tool_name":"PowerShell","tool_use_id":"toolu_01LCkqEmHMMFfrjCRgUMhRFi","tool_input":{"command":"node bonus/dom-snapshot.mts inventory.html --login | Select-String 'title\"|cart-badge'","timeout":120000,"description":"Snapshot inventory title text"}}]
