import { test, expect } from '../../src/ui/fixtures';
import { PASSWORD, USERS } from '../../src/ui/data/users';

/**
 * Each test here describes the EXPECTED behaviour and is marked with test.fail(),
 * because the application currently behaves differently (see "Bugs" in README.md).
 * CI stays green while the bug exists. When a bug gets fixed the test "unexpectedly
 * passes", the run goes red, and the test.fail() line has to be removed.
 */
test.describe('Known bugs', { tag: '@known-bug' }, () => {
  test('BUG-UI-01: checkout cannot be started with an empty cart', async ({ page, loggedIn, cartPage }) => {
    test.fail(true, 'BUG-UI-01: an order with an empty cart is accepted');

    await loggedIn.header.openCart();
    await expect(cartPage.items).toHaveCount(0);

    await cartPage.checkoutButton.click();
    await expect(page, 'checkout must not start with an empty cart').toHaveURL(/\/cart\.html$/);
  });

  test('BUG-UI-02: checkout information made of spaces is rejected', async ({ loggedIn, cartPage, checkoutPage }) => {
    test.fail(true, 'BUG-UI-02: whitespace-only first name, last name and postal code are accepted');

    await loggedIn.addToCart('Sauce Labs Onesie');
    await loggedIn.header.openCart();
    await cartPage.checkoutButton.click();

    await checkoutPage.fillInfo({ firstName: '   ', lastName: '   ', postalCode: '   ' });
    await expect(checkoutPage.error).toHaveText('Error: First Name is required');
  });

  test("BUG-UI-03: the next user on the same browser does not get the previous user's cart", async ({
    page,
    loggedIn,
    loginPage,
    inventoryPage,
  }) => {
    test.fail(true, 'BUG-UI-03: cart contents survive logout and are shown to the next user');

    await loggedIn.addToCart('Sauce Labs Backpack');
    await expect(loggedIn.header.cartBadge).toHaveText('1');
    await loggedIn.header.logout();

    await loginPage.login(USERS.visual, PASSWORD);
    await expect(page).toHaveURL(/\/inventory\.html$/);
    await expect(inventoryPage.header.cartBadge, "another user's cart must start empty").toBeHidden();
  });

  test('BUG-UI-04: application deep links answer with HTTP 200', async ({ page }) => {
    test.fail(true, 'BUG-UI-04: /cart.html, /inventory.html and other routes are served with HTTP 404');

    const response = await page.goto('/cart.html');
    expect(response?.status(), 'status of GET /cart.html').toBe(200);
  });
});
