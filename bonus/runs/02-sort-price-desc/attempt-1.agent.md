I wrote the test to `tests/ui/generated/02-sort-price-desc.spec.ts` and didn't run it, since the pipeline will.

**Page objects used:**
- **Fixture:** `loggedIn`, which returns an `InventoryPage`.
- **`InventoryPage` actions:** `sortBy('hilo')` and `prices()`.
- **`InventoryPage` locators:** `sortSelect`, `activeSortOption` and `items`.

**Assertions, one group per expected result:**
- **Sort control shows the choice:** the dropdown's value is `hilo`, and the label above it reads "Price (high to low)".
- **First and last products:** the first card is "Sauce Labs Fleece Jacket" at "$49.99" and the last is "Sauce Labs Onesie" at "$7.99". These assertions retry until the list re-renders after sorting.
- **Descending prices:** there are 6 cards, and each price is no higher than the one before it.

**Taken from `node bonus/dom-snapshot.mts inventory.html --login`:**
- **Dropdown option:** value `hilo` has the label "Price (high to low)".
- **Name and price ids:** I used the `inventory-item-name` and `inventory-item-price` test ids inside each product card.
- **Expected texts:** the product names and prices match the live site. It has 6 products, and "$49.99" and "$7.99" are the highest and lowest prices.

---
turns: 8, cost: $0.2478, permission denials: [{"tool_name":"PowerShell","tool_use_id":"toolu_011bH3iX521DL8195YhfJRam","tool_input":{"command":"Get-Content src/ui/fixtures.ts, src/ui/pages/InventoryPage.ts, src/ui/pages/Header.ts; Get-ChildItem tests/ui/generated; Get-Content tests/ui/sorting.spec.ts","description":"Read fixtures, page objects, existing sorting spec"}}]
