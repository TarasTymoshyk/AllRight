import { test, expect } from '../../../src/ui/fixtures';

const BACKPACK = 'Sauce Labs Backpack';
const BIKE_LIGHT = 'Sauce Labs Bike Light';

test.describe('Cart badge', () => {
  test('badge counts added products and drops to 1 after one is removed in the cart', async ({ page, loggedIn, cartPage }) => {
    // Precondition: the cart is empty, so there is no badge.
    await expect(loggedIn.header.cartBadge).toBeHidden();

    // Step 1: add two products from the catalog.
    await loggedIn.addToCart(BACKPACK);
    await loggedIn.addToCart(BIKE_LIGHT);
    await expect(loggedIn.header.cartBadge).toHaveText('2');

    // Step 2: open the cart. Wait for the checkout button, which only the cart page has,
    // before reading items (the cart reuses the catalog's data-test ids).
    await loggedIn.header.openCart();
    await expect(page).toHaveURL(/\/cart\.html$/);
    await expect(cartPage.checkoutButton).toBeVisible();
    await expect(cartPage.items).toHaveCount(2);
    await expect(cartPage.itemNames).toHaveText([BACKPACK, BIKE_LIGHT]);

    // Step 3: remove the backpack in the cart.
    await cartPage.remove(BACKPACK);
    await expect(cartPage.items).toHaveCount(1);
    await expect(cartPage.itemNames).toHaveText([BIKE_LIGHT]);
    await expect(cartPage.header.cartBadge).toHaveText('1');
  });
});
