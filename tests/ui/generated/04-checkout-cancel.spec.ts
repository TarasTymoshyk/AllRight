import { test, expect } from '../../../src/ui/fixtures';
import type { CustomerInfo } from '../../../src/ui/pages/CheckoutPage';

const PRODUCTS = ['Sauce Labs Backpack', 'Sauce Labs Bike Light'];
const CUSTOMER: CustomerInfo = { firstName: 'Ivan', lastName: 'Test', postalCode: '01001' };

test.describe('Checkout cancel', () => {
  test('cancelling checkout on either step keeps the cart contents', async ({ page, loggedIn, cartPage, checkoutPage }) => {
    // The Cancel button is not in CheckoutPage; data-test="cancel" is on both checkout
    // steps (taken from the live DOM of checkout-step-one.html and checkout-step-two.html).
    const cancelButton = page.getByTestId('cancel');
    const header = loggedIn.header;

    // Precondition: the cart is empty.
    await expect(header.cartBadge).toBeHidden();

    // Step 1: add both products from the catalog.
    for (const product of PRODUCTS) await loggedIn.addToCart(product);
    await expect(header.cartBadge).toHaveText('2');

    // Step 2: open the cart and start checkout.
    await header.openCart();
    await expect(header.title).toHaveText('Your Cart');
    await cartPage.checkoutButton.click();
    await expect(page).toHaveURL(/\/checkout-step-one\.html$/);
    await expect(header.title).toHaveText('Checkout: Your Information');

    // Step 3: cancel on "Your Information" -> back in the cart with both items.
    await cancelButton.click();
    await expect(page).toHaveURL(/\/cart\.html$/);
    await expect(header.title).toHaveText('Your Cart');
    await expect(cartPage.checkoutButton).toBeVisible();
    await expect(cartPage.itemNames).toHaveText(PRODUCTS);

    // Step 4: checkout again, fill the form, continue to the overview.
    await cartPage.checkoutButton.click();
    await expect(page).toHaveURL(/\/checkout-step-one\.html$/);
    await expect(header.title).toHaveText('Checkout: Your Information');
    await checkoutPage.fillInfo(CUSTOMER);
    await expect(page).toHaveURL(/\/checkout-step-two\.html$/);
    await expect(header.title).toHaveText('Checkout: Overview');

    // Step 5: cancel on "Overview" -> back in the catalog, badge still shows 2.
    await cancelButton.click();
    await expect(page).toHaveURL(/\/inventory\.html$/);
    await expect(header.title).toHaveText('Products');
    await expect(loggedIn.sortSelect).toBeVisible();
    await expect(header.cartBadge).toHaveText('2');

    // Step 6: open the cart -> both products are still there.
    await header.openCart();
    await expect(page).toHaveURL(/\/cart\.html$/);
    await expect(header.title).toHaveText('Your Cart');
    await expect(cartPage.checkoutButton).toBeVisible();
    await expect(cartPage.itemNames).toHaveText(PRODUCTS);
  });
});
