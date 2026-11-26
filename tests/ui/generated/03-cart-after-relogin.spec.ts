import { test, expect } from '../../../src/ui/fixtures';
import { PASSWORD, USERS } from '../../../src/ui/data/users';

const BACKPACK = 'Sauce Labs Backpack';

test.describe('Cart isolation between users', { tag: '@known-bug' }, () => {
  test("the next user on the same browser starts with an empty cart after the previous user logs out", async ({
    page,
    loggedIn,
    loginPage,
    inventoryPage,
    cartPage,
  }) => {
    // Already reported as BUG-UI-03 in README.md: cart contents survive logout.
    test.fail(true, 'BUG-UI-03: cart contents survive logout and are shown to the next user');

    // Step 1 (loggedIn fixture): standard_user is on the catalog.
    // Step 2: add the backpack.
    await loggedIn.addToCart(BACKPACK);
    await expect(loggedIn.header.cartBadge).toHaveText('1');

    // Step 3: log out through the burger menu.
    await loggedIn.header.logout();
    await expect(loginPage.loginButton).toBeVisible();

    // Step 4: log in as visual_user in the same browser.
    await loginPage.login(USERS.visual, PASSWORD);
    await expect(page).toHaveURL(/\/inventory\.html$/);
    await expect(inventoryPage.items.first()).toBeVisible();
    // Soft, so step 5 is still checked when the badge is wrong.
    await expect.soft(inventoryPage.header.cartBadge, "another user's cart badge must not be shown").toBeHidden();

    // Step 5: open the cart. Wait for cart-only content before counting items,
    // because the cart reuses the catalog's item test ids.
    await inventoryPage.header.openCart();
    await expect(page).toHaveURL(/\/cart\.html$/);
    await expect(cartPage.header.title).toHaveText('Your Cart');
    await expect(cartPage.checkoutButton).toBeVisible();
    await expect(cartPage.items, "another user's cart must be empty").toHaveCount(0);
  });
});
