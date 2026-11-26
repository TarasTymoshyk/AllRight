import { test, expect } from '../../src/ui/fixtures';

const BACKPACK = 'Sauce Labs Backpack';
const BIKE_LIGHT = 'Sauce Labs Bike Light';

test.describe('Cart', () => {
  test('adding and removing products keeps badge, buttons and cart contents in sync', async ({ page, loggedIn, cartPage }) => {
    await expect(loggedIn.header.cartBadge).toBeHidden();

    await loggedIn.addToCart(BACKPACK);
    await loggedIn.addToCart(BIKE_LIGHT);
    await expect(loggedIn.header.cartBadge).toHaveText('2');
    await expect(loggedIn.item(BACKPACK).getByRole('button', { name: 'Remove' })).toBeVisible();
    const backpackPrice = await loggedIn.item(BACKPACK).getByTestId('inventory-item-price').innerText();

    await loggedIn.header.openCart();
    await expect(page).toHaveURL(/\/cart\.html$/);
    await expect(cartPage.itemNames).toHaveText([BACKPACK, BIKE_LIGHT]);
    await expect(cartPage.item(BACKPACK).getByTestId('item-quantity')).toHaveText('1');
    await expect(cartPage.item(BACKPACK).getByTestId('inventory-item-price')).toHaveText(backpackPrice);

    await cartPage.remove(BIKE_LIGHT);
    await expect(cartPage.items).toHaveCount(1);
    await expect(cartPage.header.cartBadge).toHaveText('1');

    // the cart survives a page reload
    await page.reload();
    await expect(cartPage.items).toHaveCount(1);

    await cartPage.continueShoppingButton.click();
    await expect(loggedIn.item(BACKPACK).getByRole('button', { name: 'Remove' })).toBeVisible();
    await expect(loggedIn.item(BIKE_LIGHT).getByRole('button', { name: 'Add to cart' })).toBeVisible();
  });
});
