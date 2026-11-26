import { test, expect } from '../../src/ui/fixtures';
import { parsePrice } from '../../src/ui/pages/InventoryPage';
import type { CustomerInfo } from '../../src/ui/pages/CheckoutPage';

const CUSTOMER: CustomerInfo = { firstName: 'Taras', lastName: 'Tester', postalCode: '79000' };

test.describe('Checkout', () => {
  test('user places an order: totals add up and the cart is emptied', async ({ page, loggedIn, cartPage, checkoutPage }) => {
    const products = ['Sauce Labs Backpack', 'Sauce Labs Bike Light'];
    for (const product of products) await loggedIn.addToCart(product);

    await loggedIn.header.openCart();
    await cartPage.checkoutButton.click();
    await expect(page).toHaveURL(/\/checkout-step-one\.html$/);

    await checkoutPage.fillInfo(CUSTOMER);
    await expect(page).toHaveURL(/\/checkout-step-two\.html$/);
    await expect(checkoutPage.overviewItemNames).toHaveText(products);

    const itemPrices = (await checkoutPage.overviewItemPrices.allInnerTexts()).map(parsePrice);
    const { subtotal, tax, total } = await checkoutPage.summary();
    expect(subtotal).toBeCloseTo(itemPrices.reduce((sum, p) => sum + p, 0), 2);
    expect(tax).toBeGreaterThan(0);
    expect(total).toBeCloseTo(subtotal + tax, 2);

    await checkoutPage.finishButton.click();
    await expect(page).toHaveURL(/\/checkout-complete\.html$/);
    await expect(checkoutPage.completeHeader).toHaveText('Thank you for your order!');
    await expect(cartPage.header.cartBadge).toBeHidden();

    await checkoutPage.backHomeButton.click();
    await expect(page).toHaveURL(/\/inventory\.html$/);
  });

  // ---------- negative ----------

  const missingFields: { title: string; info: Partial<CustomerInfo>; error: string }[] = [
    { title: 'all fields empty', info: {}, error: 'Error: First Name is required' },
    { title: 'last name missing', info: { firstName: CUSTOMER.firstName }, error: 'Error: Last Name is required' },
    {
      title: 'postal code missing',
      info: { firstName: CUSTOMER.firstName, lastName: CUSTOMER.lastName },
      error: 'Error: Postal Code is required',
    },
  ];

  for (const { title, info, error } of missingFields) {
    test(`checkout information is required: ${title}`, async ({ page, loggedIn, cartPage, checkoutPage }) => {
      await loggedIn.addToCart('Sauce Labs Onesie');
      await loggedIn.header.openCart();
      await cartPage.checkoutButton.click();

      await checkoutPage.fillInfo(info);

      await expect(checkoutPage.error).toHaveText(error);
      await expect(page).toHaveURL(/\/checkout-step-one\.html$/);
    });
  }
});
